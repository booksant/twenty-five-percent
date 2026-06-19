import type { Job, ShiftEntry } from '@/data/types'
import {
  getPayPeriodContainingDate,
  isDateInRange,
  resolvePayPeriodConfig,
  type DateRange,
} from '@/lib/period'

export function shiftHours(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 0
  const [sh, sm] = startTime.split(':').map(Number)
  const [eh, em] = endTime.split(':').map(Number)
  if (Number.isNaN(sh) || Number.isNaN(eh)) return 0
  let startMins = sh * 60 + sm
  let endMins = eh * 60 + em
  if (endMins <= startMins) endMins += 24 * 60
  return (endMins - startMins) / 60
}

export function getHourlyRateForDate(job: Job, date: string): number {
  if (!job.has_hourly_wage || job.wage_history.length === 0) return 0
  const sorted = [...job.wage_history].sort((a, b) =>
    b.effective_date.localeCompare(a.effective_date),
  )
  const active = sorted.find((entry) => entry.effective_date <= date)
  if (active) return active.hourly_rate
  const earliest = [...job.wage_history].sort((a, b) =>
    a.effective_date.localeCompare(b.effective_date),
  )[0]
  return earliest?.hourly_rate ?? 0
}

export function grossForShiftHours(job: Job, date: string, hours: number): number {
  const rate = getHourlyRateForDate(job, date)
  return round2(hours * rate)
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export interface DraftShiftHours {
  date: string
  startTime: string
  endTime: string
  shiftId?: string
}

export function computePayPeriodGrossExpected(
  job: Job,
  periodShifts: ShiftEntry[],
  draft?: DraftShiftHours,
): number {
  if (!job.has_hourly_wage) return 0

  let total = 0
  const periodRange = draft
    ? getPayPeriodContainingDate(resolvePayPeriodConfig(job), draft.date)
    : null

  for (const shift of periodShifts) {
    if (draft?.shiftId && shift.id === draft.shiftId) continue
    if (periodRange && !isDateInRange(shift.date, periodRange)) continue
    const hours = shiftHours(shift.start_time, shift.end_time)
    total += grossForShiftHours(job, shift.date, hours)
  }

  if (draft && periodRange && isDateInRange(draft.date, periodRange)) {
    const draftHours = shiftHours(draft.startTime, draft.endTime)
    total += grossForShiftHours(job, draft.date, draftHours)
  }

  return round2(total)
}

export function shiftsInPayPeriod(
  shifts: ShiftEntry[],
  period: DateRange,
): ShiftEntry[] {
  return shifts.filter((s) => isDateInRange(s.date, period))
}

export function computeDeductionPercent(gross: number, actual: number): number | null {
  if (gross <= 0) return null
  return round2(((gross - actual) / gross) * 100)
}
