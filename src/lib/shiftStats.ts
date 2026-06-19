import type { Job, OwedMoneyItem, ShiftEntry } from '@/data/types'
import {
  getCalendarWeekForDate,
  getCurrentPayPeriod,
  getPreviousPayPeriod,
  isDateInRange,
  resolvePayPeriodConfig,
  type DateRange,
} from '@/lib/period'

export interface JobPeriodStats {
  takeHome: number
  tips: number
  hours: number
  dollarsPerHourWithTips: number
  owed: number
}

export interface CalendarWeekStats extends JobPeriodStats {
  week: DateRange
}

function shiftHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number)
  const [eh, em] = endTime.split(':').map(Number)
  let startMins = sh * 60 + sm
  let endMins = eh * 60 + em
  if (endMins <= startMins) endMins += 24 * 60
  return (endMins - startMins) / 60
}

export function shiftTakeHome(shift: ShiftEntry, job: Job): number {
  let total = shift.tips_taken_home
  if (job.has_hourly_wage && shift.is_payday && shift.actual_paycheck_received != null) {
    total += shift.actual_paycheck_received
  }
  return total
}

function shiftsInRange(shifts: ShiftEntry[], range: DateRange): ShiftEntry[] {
  return shifts.filter((s) => isDateInRange(s.date, range))
}

export function computeJobPeriodStats(
  job: Job,
  shifts: ShiftEntry[],
  owedItems: OwedMoneyItem[],
  range: DateRange,
): JobPeriodStats {
  const periodShifts = shiftsInRange(shifts, range)
  const tips = periodShifts.reduce((sum, s) => sum + s.tips_taken_home, 0)
  const hours = periodShifts.reduce((sum, s) => sum + shiftHours(s.start_time, s.end_time), 0)
  const takeHome = periodShifts.reduce((sum, s) => sum + shiftTakeHome(s, job), 0)
  const dollarsPerHourWithTips = hours > 0 ? tips / hours : 0
  const owed = owedItems
    .filter((item) => item.job_id === job.id && !item.received)
    .reduce((sum, item) => sum + item.amount, 0)

  return { takeHome, tips, hours, dollarsPerHourWithTips, owed }
}

export function computeJobPayPeriodStats(
  job: Job,
  shifts: ShiftEntry[],
  owedItems: OwedMoneyItem[],
  referenceDate = new Date(),
): JobPeriodStats {
  const range = getCurrentPayPeriod(resolvePayPeriodConfig(job), referenceDate)
  return computeJobPeriodStats(job, shifts, owedItems, range)
}

export function computeJobPreviousPayPeriodStats(
  job: Job,
  shifts: ShiftEntry[],
  owedItems: OwedMoneyItem[],
  referenceDate = new Date(),
): JobPeriodStats {
  const range = getPreviousPayPeriod(resolvePayPeriodConfig(job), referenceDate)
  return computeJobPeriodStats(job, shifts, owedItems, range)
}

export function computeJobCalendarWeekStats(
  job: Job,
  shifts: ShiftEntry[],
  owedItems: OwedMoneyItem[],
  referenceDate: Date | string = new Date(),
): JobPeriodStats {
  const week = getCalendarWeekForDate(referenceDate)
  return computeJobPeriodStats(job, shifts, owedItems, week)
}

export function groupShiftsByCalendarWeek(shifts: ShiftEntry[]): Map<string, ShiftEntry[]> {
  const byWeek = new Map<string, ShiftEntry[]>()
  for (const shift of shifts) {
    const weekStart = getCalendarWeekForDate(shift.date).start
    const list = byWeek.get(weekStart) ?? []
    list.push(shift)
    byWeek.set(weekStart, list)
  }
  return byWeek
}

export function computeTopCalendarWeeks(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  count = 5,
): CalendarWeekStats[] {
  const jobsById = new Map(jobs.map((job) => [job.id, job]))
  const weekShifts = new Map<string, ShiftEntry[]>()

  for (const [jobId, shifts] of shiftsByJob) {
    if (!jobsById.has(jobId)) {
      continue
    }
    for (const [weekStart, weekShiftList] of groupShiftsByCalendarWeek(shifts)) {
      const combined = weekShifts.get(weekStart) ?? []
      combined.push(...weekShiftList)
      weekShifts.set(weekStart, combined)
    }
  }

  const ranked: CalendarWeekStats[] = []
  for (const [weekStart, weekShiftList] of weekShifts) {
    const week = getCalendarWeekForDate(weekStart)
    let takeHome = 0
    let tips = 0
    let hours = 0

    for (const shift of weekShiftList) {
      const job = jobsById.get(shift.job_id)
      if (!job) {
        continue
      }
      takeHome += shiftTakeHome(shift, job)
      tips += shift.tips_taken_home
      hours += shiftHours(shift.start_time, shift.end_time)
    }

    ranked.push({
      week,
      takeHome,
      tips,
      hours,
      dollarsPerHourWithTips: hours > 0 ? tips / hours : 0,
      owed: 0,
    })
  }

  ranked.sort((a, b) => b.takeHome - a.takeHome || b.week.start.localeCompare(a.week.start))
  return ranked.slice(0, count)
}

export function computeBestCalendarWeek(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
): CalendarWeekStats | null {
  const [best] = computeTopCalendarWeeks(jobs, shiftsByJob, 1)
  return best ?? null
}

export function computeCombinedTakeHome(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  range: DateRange,
): number {
  return jobs.reduce((total, job) => {
    const shifts = shiftsByJob.get(job.id) ?? []
    const stats = computeJobPeriodStats(job, shifts, [], range)
    return total + stats.takeHome
  }, 0)
}

export function computeCombinedPayPeriodTakeHome(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  referenceDate = new Date(),
): number {
  return jobs.reduce((total, job) => {
    const shifts = shiftsByJob.get(job.id) ?? []
    const stats = computeJobPayPeriodStats(job, shifts, [], referenceDate)
    return total + stats.takeHome
  }, 0)
}

export function computeCombinedPreviousPayPeriodTakeHome(
  jobs: Job[],
  shiftsByJob: Map<string, ShiftEntry[]>,
  referenceDate = new Date(),
): number {
  return jobs.reduce((total, job) => {
    const shifts = shiftsByJob.get(job.id) ?? []
    const stats = computeJobPreviousPayPeriodStats(job, shifts, [], referenceDate)
    return total + stats.takeHome
  }, 0)
}
