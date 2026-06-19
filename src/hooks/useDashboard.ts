import { useCallback, useEffect, useMemo, useState } from 'react'
import { jobRepository, owedRepository, settingsRepository, shiftRepository } from '@/data/repositories'
import type { Job, OwedMoneyItem, ShiftEntry } from '@/data/types'
import {
  getCalendarWeekForDate,
  getCurrentPayPeriod,
  getPreviousPayPeriod,
  isDateInRange,
  resolvePayPeriodConfig,
  type DateRange,
} from '@/lib/period'
import { groupShiftsByCalendarWeek } from '@/lib/shiftStats'
import { formatCurrency, formatHours, formatRate } from '@/lib/format'

export type DashboardMetric =
  | 'total-earnings'
  | 'total-tips'
  | 'hourly-rate'
  | 'hours-worked'
  | 'tax-set-aside'
  | 'tip-gap'
  | 'best-week'

export type IncomeType = 'tips-only' | 'wages-only' | 'all'
export type JobScope = 'selected' | 'choose' | 'all'

export interface DashboardFilters {
  metric: DashboardMetric
  incomeType: IncomeType
  jobScope: JobScope
  chosenJobIds: string[]
}

export interface RankedBarItem {
  id: string
  label: string
  value: number
  subtitle?: string
}

export interface TrendPoint {
  label: string
  value: number
}

export interface DashboardResolved {
  heroValue: number
  heroPrevious: number
  heroSubtitle?: string
  topWeeks: RankedBarItem[]
  trend: TrendPoint[]
  sections: RankedBarItem[]
  statTiles: { label: string; value: string; valueClassName?: string }[]
}

export const METRIC_OPTIONS: { id: DashboardMetric; label: string; wageDependent?: boolean }[] = [
  { id: 'total-earnings', label: 'Total earnings' },
  { id: 'total-tips', label: 'Total tips' },
  { id: 'hourly-rate', label: '$/hr' },
  { id: 'hours-worked', label: 'Hours worked' },
  { id: 'tax-set-aside', label: 'Tax set-aside' },
  { id: 'tip-gap', label: 'Tip gap' },
  { id: 'best-week', label: 'Best week' },
]

export const INCOME_TYPE_OPTIONS: { id: IncomeType; label: string; wageDependent?: boolean }[] = [
  { id: 'tips-only', label: 'Tips only' },
  { id: 'wages-only', label: 'Wages only', wageDependent: true },
  { id: 'all', label: 'All combined' },
]

export const JOB_SCOPE_OPTIONS: { id: JobScope; label: string }[] = [
  { id: 'selected', label: 'Selected job' },
  { id: 'choose', label: 'Choose jobs' },
  { id: 'all', label: 'All jobs' },
]

function shiftHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number)
  const [eh, em] = endTime.split(':').map(Number)
  let startMins = sh * 60 + sm
  let endMins = eh * 60 + em
  if (endMins <= startMins) endMins += 24 * 60
  return (endMins - startMins) / 60
}

function wageFromShift(shift: ShiftEntry, job: Job): number {
  if (!job.has_hourly_wage || !shift.is_payday) return 0
  return shift.actual_paycheck_received ?? 0
}

function earningsFromShift(shift: ShiftEntry, job: Job, incomeType: IncomeType): number {
  if (incomeType === 'tips-only') return shift.tips_taken_home
  if (incomeType === 'wages-only') return wageFromShift(shift, job)
  return shift.tips_taken_home + wageFromShift(shift, job)
}

interface PeriodTotals {
  earnings: number
  tips: number
  wages: number
  hours: number
  taxSetAside: number
  shiftTipGap: number
}

function emptyTotals(): PeriodTotals {
  return { earnings: 0, tips: 0, wages: 0, hours: 0, taxSetAside: 0, shiftTipGap: 0 }
}

function mergeTotals(a: PeriodTotals, b: PeriodTotals): PeriodTotals {
  return {
    earnings: a.earnings + b.earnings,
    tips: a.tips + b.tips,
    wages: a.wages + b.wages,
    hours: a.hours + b.hours,
    taxSetAside: a.taxSetAside + b.taxSetAside,
    shiftTipGap: a.shiftTipGap + b.shiftTipGap,
  }
}

function totalsForShifts(
  jobsById: Map<string, Job>,
  shifts: ShiftEntry[],
  incomeType: IncomeType,
): PeriodTotals {
  return shifts.reduce((acc, shift) => {
    const job = jobsById.get(shift.job_id)
    if (!job) return acc
    const hours = shiftHours(shift.start_time, shift.end_time)
    const wages = wageFromShift(shift, job)
    return {
      earnings: acc.earnings + earningsFromShift(shift, job, incomeType),
      tips: acc.tips + shift.tips_taken_home,
      wages: acc.wages + wages,
      hours: acc.hours + hours,
      taxSetAside: acc.taxSetAside + shift.tax_set_aside_amount,
      shiftTipGap: acc.shiftTipGap + shift.tips_owed_to_me,
    }
  }, emptyTotals())
}

function outstandingOwed(jobs: Job[], owedByJob: Map<string, OwedMoneyItem[]>): number {
  return jobs.reduce((sum, job) => {
    const items = owedByJob.get(job.id) ?? []
    return sum + items.filter((i) => !i.received).reduce((s, i) => s + i.amount, 0)
  }, 0)
}

function metricFromTotals(
  metric: DashboardMetric,
  totals: PeriodTotals,
  owedOutstanding: number,
): number {
  switch (metric) {
    case 'total-earnings':
      return totals.earnings
    case 'total-tips':
      return totals.tips
    case 'hourly-rate':
      return totals.hours > 0 ? totals.earnings / totals.hours : 0
    case 'hours-worked':
      return totals.hours
    case 'tax-set-aside':
      return totals.taxSetAside
    case 'tip-gap':
      return totals.shiftTipGap + owedOutstanding
    case 'best-week':
      return totals.earnings
    default:
      return 0
  }
}

function totalsForJobsCurrentPeriod(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  incomeType: IncomeType,
  referenceDate = new Date(),
): PeriodTotals {
  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  return jobs.reduce((acc, job) => {
    const range = getCurrentPayPeriod(resolvePayPeriodConfig(job), referenceDate)
    const shifts = (shiftsByJob.get(job.id) ?? []).filter((s) => isDateInRange(s.date, range))
    return mergeTotals(acc, totalsForShifts(jobsById, shifts, incomeType))
  }, emptyTotals())
}

function totalsForJobsPreviousPeriod(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  incomeType: IncomeType,
  referenceDate = new Date(),
): PeriodTotals {
  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  return jobs.reduce((acc, job) => {
    const range = getPreviousPayPeriod(resolvePayPeriodConfig(job), referenceDate)
    const shifts = (shiftsByJob.get(job.id) ?? []).filter((s) => isDateInRange(s.date, range))
    return mergeTotals(acc, totalsForShifts(jobsById, shifts, incomeType))
  }, emptyTotals())
}

function scopedShifts(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
): ShiftEntry[] {
  const jobIds = new Set(jobs.map((j) => j.id))
  const result: ShiftEntry[] = []
  for (const [jobId, shifts] of shiftsByJob) {
    if (jobIds.has(jobId)) result.push(...shifts)
  }
  return result
}

function weekTotals(
  jobs: Job[],
  weekShifts: ShiftEntry[],
  owedByJob: Map<string, OwedMoneyItem[]>,
  incomeType: IncomeType,
  metric: DashboardMetric,
): number {
  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  const totals = totalsForShifts(jobsById, weekShifts, incomeType)
  const jobIdsInWeek = new Set(weekShifts.map((s) => s.job_id))
  const weekJobs = jobs.filter((j) => jobIdsInWeek.has(j.id))
  const owed = outstandingOwed(weekJobs, owedByJob)
  return metricFromTotals(metric, totals, owed)
}

function formatWeekLabel(range: DateRange): string {
  const start = parseShortDate(range.start)
  const end = parseShortDate(range.end)
  return `${start} – ${end}`
}

function parseShortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-')
  return `${Number(m)}/${Number(d)}`
}

function resolveScopedJobs(
  allJobs: Job[],
  selectedJobId: string | null,
  filters: DashboardFilters,
): Job[] {
  if (allJobs.length === 0) return []
  if (filters.jobScope === 'all') return allJobs
  if (filters.jobScope === 'choose') {
    const chosen = allJobs.filter((j) => filters.chosenJobIds.includes(j.id))
    return chosen.length > 0 ? chosen : allJobs
  }
  const selected = allJobs.find((j) => j.id === selectedJobId) ?? allJobs[0]
  return selected ? [selected] : []
}

function scopeHasWageJob(jobs: Job[]): boolean {
  return jobs.some((j) => j.has_hourly_wage)
}

function scopeIsTipsOnly(jobs: Job[]): boolean {
  return jobs.length > 0 && jobs.every((j) => !j.has_hourly_wage)
}

export function getAvailableMetrics(jobs: Job[]): DashboardMetric[] {
  const tipsOnly = scopeIsTipsOnly(jobs)
  return METRIC_OPTIONS.filter((m) => !tipsOnly || !m.wageDependent).map((m) => m.id)
}

export function getAvailableIncomeTypes(jobs: Job[]): IncomeType[] {
  if (!scopeHasWageJob(jobs)) return ['tips-only']
  return INCOME_TYPE_OPTIONS.map((o) => o.id)
}

export function getMetricLabel(metric: DashboardMetric): string {
  return METRIC_OPTIONS.find((m) => m.id === metric)?.label ?? metric
}

export function formatMetricValue(metric: DashboardMetric, value: number): string {
  if (metric === 'hours-worked') return formatHours(value)
  if (metric === 'hourly-rate') return formatRate(value)
  return formatCurrency(value)
}

export function getIncomeTypeLabel(incomeType: IncomeType): string {
  return INCOME_TYPE_OPTIONS.find((o) => o.id === incomeType)?.label ?? incomeType
}

export function getJobScopeLabel(
  jobScope: JobScope,
  scopedJobs: Job[],
  selectedJob: Job | undefined,
): string {
  if (jobScope === 'all') return 'All jobs'
  if (jobScope === 'selected') return selectedJob?.name ?? scopedJobs[0]?.name ?? 'No job'
  if (scopedJobs.length === 1) return scopedJobs[0].name
  return `${scopedJobs.length} jobs`
}

function computeTopWeeks(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  owedByJob: Map<string, OwedMoneyItem[]>,
  metric: DashboardMetric,
  incomeType: IncomeType,
  count = 5,
): RankedBarItem[] {
  const allShifts = scopedShifts(jobs, shiftsByJob)
  const byWeek = groupShiftsByCalendarWeek(allShifts)
  const ranked: { range: DateRange; value: number }[] = []

  for (const [, weekShifts] of byWeek) {
    if (weekShifts.length === 0) continue
    const week = getCalendarWeekForDate(weekShifts[0].date)
    const value = weekTotals(jobs, weekShifts, owedByJob, incomeType, metric)
    ranked.push({ range: week, value })
  }

  ranked.sort((a, b) => b.value - a.value || b.range.start.localeCompare(a.range.start))
  return ranked.slice(0, count).map((item, index) => ({
    id: item.range.start,
    label: formatWeekLabel(item.range),
    value: item.value,
    subtitle: index === 0 && metric === 'best-week' ? 'Best' : undefined,
  }))
}

function computeTrend(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  owedByJob: Map<string, OwedMoneyItem[]>,
  metric: DashboardMetric,
  incomeType: IncomeType,
  weeks = 8,
): TrendPoint[] {
  const allShifts = scopedShifts(jobs, shiftsByJob)
  const byWeek = groupShiftsByCalendarWeek(allShifts)
  const weekStarts = [...byWeek.keys()].sort()
  const recent = weekStarts.slice(-weeks)

  return recent.map((weekStart) => {
    const weekShifts = byWeek.get(weekStart) ?? []
    const week = getCalendarWeekForDate(weekStart)
    const value = weekTotals(jobs, weekShifts, owedByJob, incomeType, metric)
    return { label: parseShortDate(week.start), value }
  })
}

function computeSections(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  owedByJob: Map<string, OwedMoneyItem[]>,
  metric: DashboardMetric,
  incomeType: IncomeType,
  referenceDate = new Date(),
): RankedBarItem[] {
  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  const periodShifts: ShiftEntry[] = []

  for (const job of jobs) {
    const range = getCurrentPayPeriod(resolvePayPeriodConfig(job), referenceDate)
    const shifts = (shiftsByJob.get(job.id) ?? []).filter((s) => isDateInRange(s.date, range))
    periodShifts.push(...shifts)
  }

  const bySection = new Map<string, ShiftEntry[]>()
  for (const shift of periodShifts) {
    const list = bySection.get(shift.section) ?? []
    list.push(shift)
    bySection.set(shift.section, list)
  }

  const ranked: RankedBarItem[] = []
  for (const [section, sectionShifts] of bySection) {
    const totals = totalsForShifts(jobsById, sectionShifts, incomeType)
    const jobIds = new Set(sectionShifts.map((s) => s.job_id))
    const sectionJobs = jobs.filter((j) => jobIds.has(j.id))
    const owed = outstandingOwed(sectionJobs, owedByJob)
    ranked.push({
      id: section,
      label: section,
      value: metricFromTotals(metric, totals, owed),
    })
  }

  ranked.sort((a, b) => b.value - a.value)
  return ranked
}

function resolveDashboard(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  owedByJob: Map<string, OwedMoneyItem[]>,
  filters: DashboardFilters,
  formatters: {
    currency: (n: number) => string
    hours: (n: number) => string
    rate: (n: number) => string
  },
): DashboardResolved {
  const current = totalsForJobsCurrentPeriod(jobs, shiftsByJob, filters.incomeType)
  const previous = totalsForJobsPreviousPeriod(jobs, shiftsByJob, filters.incomeType)
  const owed = outstandingOwed(jobs, owedByJob)

  const topWeeks = computeTopWeeks(jobs, shiftsByJob, owedByJob, filters.metric, filters.incomeType)
  const bestWeek = topWeeks[0]

  let heroValue = metricFromTotals(filters.metric, current, owed)
  let heroPrevious = metricFromTotals(filters.metric, previous, owed)
  let heroSubtitle: string | undefined

  if (filters.metric === 'best-week' && bestWeek) {
    heroValue = bestWeek.value
    heroSubtitle = bestWeek.label
    const prevBest = topWeeks[1]
    heroPrevious = prevBest?.value ?? 0
  }

  const trend = computeTrend(jobs, shiftsByJob, owedByJob, filters.metric, filters.incomeType)
  const sections = computeSections(jobs, shiftsByJob, owedByJob, filters.metric, filters.incomeType)

  const hourlyDisplay =
    current.hours > 0 ? formatters.rate(current.earnings / current.hours) : '—'
  const tipGap = current.shiftTipGap + owed

  const statTiles = [
    { label: 'Tips', value: formatters.currency(current.tips) },
    { label: 'Hours', value: formatters.hours(current.hours) },
    { label: '$/hr', value: hourlyDisplay },
    {
      label: 'Tip gap',
      value: formatters.currency(tipGap),
      valueClassName: tipGap > 0 ? 'text-owed' : undefined,
    },
  ]

  if (scopeHasWageJob(jobs) && filters.incomeType !== 'tips-only') {
    statTiles[2] = {
      label: filters.incomeType === 'wages-only' ? '$/hr wages' : '$/hr all',
      value: hourlyDisplay,
    }
  }

  return {
    heroValue,
    heroPrevious,
    heroSubtitle,
    topWeeks,
    trend,
    sections,
    statTiles,
  }
}

export interface UseDashboardResult {
  loading: boolean
  jobs: Job[]
  selectedJobId: string | null
  scopedJobs: Job[]
  filters: DashboardFilters
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilters>>
  resolved: DashboardResolved | null
  filterSummary: string
  refresh: () => Promise<void>
}

const DEFAULT_FILTERS: DashboardFilters = {
  metric: 'total-tips',
  incomeType: 'tips-only',
  jobScope: 'selected',
  chosenJobIds: [],
}

export function useDashboard(): UseDashboardResult {
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<Job[]>([])
  const [shiftsByJob, setShiftsByJob] = useState<Map<string, ShiftEntry[]>>(new Map())
  const [owedByJob, setOwedByJob] = useState<Map<string, OwedMoneyItem[]>>(new Map())
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [allJobs, allShifts, allOwed, selectedId] = await Promise.all([
        jobRepository.getAll(),
        shiftRepository.getAll(),
        owedRepository.getAll(),
        settingsRepository.getSelectedJobId(),
      ])

      const shiftsMap = new Map<string, ShiftEntry[]>()
      for (const shift of allShifts) {
        const list = shiftsMap.get(shift.job_id) ?? []
        list.push(shift)
        shiftsMap.set(shift.job_id, list)
      }

      const owedMap = new Map<string, OwedMoneyItem[]>()
      for (const item of allOwed) {
        const list = owedMap.get(item.job_id) ?? []
        list.push(item)
        owedMap.set(item.job_id, list)
      }

      setJobs(allJobs)
      setShiftsByJob(shiftsMap)
      setOwedByJob(owedMap)
      setSelectedJobId(selectedId ?? allJobs[0]?.id ?? null)

      setFilters((prev) => ({
        ...prev,
        chosenJobIds:
          prev.chosenJobIds.length > 0
            ? prev.chosenJobIds.filter((id) => allJobs.some((j) => j.id === id))
            : allJobs.map((j) => j.id),
      }))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const scopedJobs = useMemo(
    () => resolveScopedJobs(jobs, selectedJobId, filters),
    [jobs, selectedJobId, filters],
  )

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? jobs[0],
    [jobs, selectedJobId],
  )

  const activeFilters = useMemo(() => {
    const availableMetrics = getAvailableMetrics(scopedJobs)
    const availableIncome = getAvailableIncomeTypes(scopedJobs)
    return {
      ...filters,
      metric: availableMetrics.includes(filters.metric) ? filters.metric : availableMetrics[0],
      incomeType: availableIncome.includes(filters.incomeType)
        ? filters.incomeType
        : availableIncome[0],
    }
  }, [filters, scopedJobs])

  const resolved = useMemo(() => {
    if (scopedJobs.length === 0) return null
    return resolveDashboard(scopedJobs, shiftsByJob, owedByJob, activeFilters, {
      currency: formatCurrency,
      hours: formatHours,
      rate: formatRate,
    })
  }, [scopedJobs, shiftsByJob, owedByJob, activeFilters])

  const filterSummary = useMemo(() => {
    const metric = getMetricLabel(activeFilters.metric)
    const scope = getJobScopeLabel(activeFilters.jobScope, scopedJobs, selectedJob)
    const income = getIncomeTypeLabel(activeFilters.incomeType)
    return `${metric} · ${scope} · ${income}`
  }, [activeFilters, scopedJobs, selectedJob])

  return {
    loading,
    jobs,
    selectedJobId,
    scopedJobs,
    filters: activeFilters,
    setFilters,
    resolved,
    filterSummary,
    refresh,
  }
}
