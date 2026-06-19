import { WEEKDAY_LABELS } from '@/lib/calendarGrid'
import { shiftTakeHome } from '@/lib/shiftStats'
import type { Job, ShiftEntry } from '@/data/types'

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

export interface DayOfWeekEstimate {
  dayOfWeek: number
  dayName: string
  averageEarnings: number
  shiftCount: number
  typicalShiftType: string | null
  typicalSection: string | null
}

export interface ShiftPatternRank {
  id: string
  dayOfWeek: number
  dayName: string
  shiftType: string
  section: string
  averageEarnings: number
  shiftCount: number
  label: string
}

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function dayOfWeekFromDate(dateStr: string): number {
  return parseDate(dateStr).getDay()
}

function mode(values: string[]): string | null {
  if (values.length === 0) return null
  const counts = new Map<string, number>()
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  let best = values[0]
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount) {
      bestCount = count
      best = value
    }
  }
  return best
}

export function estimateDayOfWeek(
  job: Job,
  shifts: ShiftEntry[],
  targetDate: string,
): DayOfWeekEstimate | null {
  const targetDow = dayOfWeekFromDate(targetDate)
  const matching = shifts.filter(
    (shift) => shift.date < targetDate && dayOfWeekFromDate(shift.date) === targetDow,
  )
  if (matching.length === 0) return null

  const earnings = matching.map((shift) => shiftTakeHome(shift, job))
  const averageEarnings = earnings.reduce((sum, value) => sum + value, 0) / earnings.length

  return {
    dayOfWeek: targetDow,
    dayName: WEEKDAY_NAMES[targetDow],
    averageEarnings,
    shiftCount: matching.length,
    typicalShiftType: mode(matching.map((shift) => shift.shift_type)),
    typicalSection: mode(matching.map((shift) => shift.section)),
  }
}

export function computeBestShiftPatterns(
  job: Job,
  shifts: ShiftEntry[],
  limit = 5,
): ShiftPatternRank[] {
  const groups = new Map<string, ShiftEntry[]>()

  for (const shift of shifts) {
    const dow = dayOfWeekFromDate(shift.date)
    const key = `${dow}|${shift.shift_type}|${shift.section}`
    const list = groups.get(key) ?? []
    list.push(shift)
    groups.set(key, list)
  }

  const ranked: ShiftPatternRank[] = []

  for (const [key, groupShifts] of groups) {
    const [dowStr, shiftType, section] = key.split('|')
    const dow = Number(dowStr)
    const earnings = groupShifts.map((shift) => shiftTakeHome(shift, job))
    const averageEarnings = earnings.reduce((sum, value) => sum + value, 0) / earnings.length

    ranked.push({
      id: key,
      dayOfWeek: dow,
      dayName: WEEKDAY_NAMES[dow],
      shiftType,
      section,
      averageEarnings,
      shiftCount: groupShifts.length,
      label: `${WEEKDAY_LABELS[dow]} · ${shiftType} · ${section}`,
    })
  }

  ranked.sort(
    (a, b) =>
      b.averageEarnings - a.averageEarnings ||
      a.label.localeCompare(b.label),
  )

  return ranked.slice(0, limit)
}

export function formatTypicalContext(
  shiftType: string | null,
  section: string | null,
): string | null {
  if (shiftType && section) return `typically ${shiftType} in ${section}`
  if (shiftType) return `typically ${shiftType}`
  if (section) return `typically ${section}`
  return null
}

export function formatDayEstimateSummary(estimate: DayOfWeekEstimate): string {
  const context = formatTypicalContext(estimate.typicalShiftType, estimate.typicalSection)
  const shiftNote =
    estimate.shiftCount === 1
      ? 'from 1 past shift'
      : `from ${estimate.shiftCount} past shifts`
  if (context) return `${context} · ${shiftNote}`
  return shiftNote
}
