import { useCallback, useEffect, useMemo, useState } from 'react'
import { jobRepository, settingsRepository, shiftRepository } from '@/data/repositories'
import type { Job, ShiftEntry } from '@/data/types'
import { buildMonthGrid, type CalendarDayCell } from '@/lib/calendarGrid'
import { formatCurrency, formatHours, formatRate } from '@/lib/format'
import { getCalendarWeekForDate, isDateInRange, toDateString } from '@/lib/period'
import { computeJobPeriodStats } from '@/lib/shiftStats'
import { estimateDayOfWeek, type DayOfWeekEstimate } from '@/lib/shiftEstimator'

export interface DayShiftInfo {
  earnings: number
  shift: ShiftEntry | null
  shiftCount: number
}

export interface CalendarWeekSummary {
  weekLabel: string
  tips: number
  hours: number
  dollarsPerHour: number
  tipGap: number
}

export interface UseCalendarResult {
  loading: boolean
  job: Job | null
  jobs: Job[]
  viewMonth: Date
  selectedDate: string
  today: string
  weeks: CalendarDayCell[][]
  weekStats: CalendarWeekSummary | null
  getDayInfo: (date: string) => DayShiftInfo
  getDayEstimate: (date: string) => DayOfWeekEstimate | null
  setViewMonth: (date: Date) => void
  setSelectedDate: (date: string) => void
  goToPreviousMonth: () => void
  goToNextMonth: () => void
  refresh: () => Promise<void>
}

function shiftForEdit(shifts: ShiftEntry[]): ShiftEntry | null {
  if (shifts.length === 0) return null
  return [...shifts].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
}

export function useCalendar(): UseCalendarResult {
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<Job[]>([])
  const [job, setJob] = useState<Job | null>(null)
  const [shifts, setShifts] = useState<ShiftEntry[]>([])
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() => toDateString(new Date()))
  const today = useMemo(() => toDateString(new Date()), [])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const allJobs = await jobRepository.getAll()
      const selectedId = await settingsRepository.getSelectedJobId()
      const activeJob =
        allJobs.find((j) => j.id === selectedId) ?? allJobs[0] ?? null

      if (activeJob && activeJob.id !== selectedId) {
        await settingsRepository.setSelectedJobId(activeJob.id)
      }

      const jobShifts = activeJob ? await shiftRepository.getByJobId(activeJob.id) : []

      setJobs(allJobs)
      setJob(activeJob)
      setShifts(jobShifts)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const shiftsByDate = useMemo(() => {
    const map = new Map<string, ShiftEntry[]>()
    for (const shift of shifts) {
      const list = map.get(shift.date) ?? []
      list.push(shift)
      map.set(shift.date, list)
    }
    return map
  }, [shifts])

  const getDayInfo = useCallback(
    (date: string): DayShiftInfo => {
      if (!job) return { earnings: 0, shift: null, shiftCount: 0 }
      const dayShifts = shiftsByDate.get(date) ?? []
      const stats = computeJobPeriodStats(job, dayShifts, [], { start: date, end: date })
      return {
        earnings: stats.takeHome,
        shift: shiftForEdit(dayShifts),
        shiftCount: dayShifts.length,
      }
    },
    [job, shiftsByDate],
  )

  const getDayEstimate = useCallback(
    (date: string): DayOfWeekEstimate | null => {
      if (!job) return null
      return estimateDayOfWeek(job, shifts, date)
    },
    [job, shifts],
  )

  const weeks = useMemo(() => buildMonthGrid(viewMonth), [viewMonth])

  const weekStats = useMemo((): CalendarWeekSummary | null => {
    if (!job) return null
    const week = getCalendarWeekForDate(selectedDate)
    const weekShifts = shifts.filter((s) => isDateInRange(s.date, week))
    const stats = computeJobPeriodStats(job, weekShifts, [], week)
    const tipGap = weekShifts.reduce((sum, s) => sum + s.tips_owed_to_me, 0)

    return {
      weekLabel: formatWeekRangeLabel(week.start, week.end),
      tips: stats.tips,
      hours: stats.hours,
      dollarsPerHour: stats.dollarsPerHourWithTips,
      tipGap,
    }
  }, [job, shifts, selectedDate])

  function goToPreviousMonth() {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  function goToNextMonth() {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  return {
    loading,
    job,
    jobs,
    viewMonth,
    selectedDate,
    today,
    weeks,
    weekStats,
    getDayInfo,
    getDayEstimate,
    setViewMonth,
    setSelectedDate,
    goToPreviousMonth,
    goToNextMonth,
    refresh,
  }
}

function formatWeekRangeLabel(start: string, end: string): string {
  const [, sm, sd] = start.split('-')
  const [, em, ed] = end.split('-')
  const sameMonth = sm === em
  if (sameMonth) return `${Number(sm)}/${Number(sd)} – ${Number(ed)}`
  return `${Number(sm)}/${Number(sd)} – ${Number(em)}/${Number(ed)}`
}

export function formatWeekStatValues(stats: CalendarWeekSummary) {
  return {
    tips: formatCurrency(stats.tips),
    hours: formatHours(stats.hours),
    rate: stats.hours > 0 ? formatRate(stats.dollarsPerHour) : '—',
    tipGap: formatCurrency(stats.tipGap),
  }
}
