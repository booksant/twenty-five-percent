/**
 * Two distinct time concepts — keep them separate:
 * - Pay period: per-job config, drives paycheck logic and period totals.
 * - Calendar week: Sunday–Saturday, drives weekly stats, best week, Top 5 Weeks.
 */

import type { Job, PayPeriodConfig, PayPeriodFrequency } from '@/data/types'

export type { PayPeriodConfig, PayPeriodFrequency }

export interface DateRange {
  start: string
  end: string
}

/** @deprecated Use DateRange */
export type PeriodBounds = DateRange

const MAX_PERIOD_STEPS = 2000

// ——— Date helpers (local calendar dates, YYYY-MM-DD) ———

export function toDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDateString(dateStr)
  d.setDate(d.getDate() + days)
  return toDateString(d)
}

export function daysBetween(startStr: string, endStr: string): number {
  const start = parseDateString(startStr)
  const end = parseDateString(endStr)
  return Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
}

export function addMonthsClamped(dateStr: string, months: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const targetMonth = date.getMonth() + months
  const result = new Date(date.getFullYear(), targetMonth, 1)
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()
  result.setDate(Math.min(d, lastDay))
  return toDateString(result)
}

export function isDateInRange(date: string, range: DateRange): boolean {
  return date >= range.start && date <= range.end
}

/** @deprecated Use isDateInRange */
export function isDateInPeriod(date: string, period: DateRange): boolean {
  return isDateInRange(date, period)
}

// ——— Pay period (per job) ———

export function createDefaultPayPeriodConfig(referenceDate = new Date()): PayPeriodConfig {
  const end = toDateString(referenceDate)
  const start = addDays(end, -6)
  return {
    next_payday: end,
    period_from: start,
    period_to: end,
    frequency: 'weekly',
  }
}

export function resolvePayPeriodConfig(job: Job): PayPeriodConfig {
  return job.pay_period_config ?? createDefaultPayPeriodConfig()
}

export function advancePayPeriod(bounds: DateRange, frequency: PayPeriodFrequency): DateRange {
  if (frequency === 'weekly') {
    return { start: addDays(bounds.start, 7), end: addDays(bounds.end, 7) }
  }
  if (frequency === 'bi-weekly') {
    return { start: addDays(bounds.start, 14), end: addDays(bounds.end, 14) }
  }
  return {
    start: addMonthsClamped(bounds.start, 1),
    end: addMonthsClamped(bounds.end, 1),
  }
}

export function retreatPayPeriod(bounds: DateRange, frequency: PayPeriodFrequency): DateRange {
  if (frequency === 'weekly') {
    return { start: addDays(bounds.start, -7), end: addDays(bounds.end, -7) }
  }
  if (frequency === 'bi-weekly') {
    return { start: addDays(bounds.start, -14), end: addDays(bounds.end, -14) }
  }
  return {
    start: addMonthsClamped(bounds.start, -1),
    end: addMonthsClamped(bounds.end, -1),
  }
}

export function getPayPeriodContainingDate(
  config: PayPeriodConfig,
  date: string,
): DateRange {
  let bounds: DateRange = { start: config.period_from, end: config.period_to }

  if (isDateInRange(date, bounds)) {
    return bounds
  }

  if (date > bounds.end) {
    let steps = 0
    while (date > bounds.end && steps < MAX_PERIOD_STEPS) {
      bounds = advancePayPeriod(bounds, config.frequency)
      steps++
    }
    return bounds
  }

  let steps = 0
  while (date < bounds.start && steps < MAX_PERIOD_STEPS) {
    bounds = retreatPayPeriod(bounds, config.frequency)
    steps++
  }
  return bounds
}

export function getCurrentPayPeriod(
  config: PayPeriodConfig,
  referenceDate = new Date(),
): DateRange {
  return getPayPeriodContainingDate(config, toDateString(referenceDate))
}

export function getPreviousPayPeriod(
  config: PayPeriodConfig,
  referenceDate = new Date(),
): DateRange {
  const current = getCurrentPayPeriod(config, referenceDate)
  return retreatPayPeriod(current, config.frequency)
}

export function getNextPayPeriod(
  config: PayPeriodConfig,
  referenceDate = new Date(),
): DateRange {
  const current = getCurrentPayPeriod(config, referenceDate)
  return advancePayPeriod(current, config.frequency)
}

export function isPayday(date: string, config: PayPeriodConfig): boolean {
  const anchor = config.next_payday
  if (date === anchor) {
    return true
  }

  if (config.frequency === 'weekly') {
    const diff = daysBetween(anchor, date)
    return diff % 7 === 0
  }

  if (config.frequency === 'bi-weekly') {
    const diff = daysBetween(anchor, date)
    return diff % 14 === 0
  }

  if (date > anchor) {
    let current = anchor
    let steps = 0
    while (current < date && steps < MAX_PERIOD_STEPS) {
      current = addMonthsClamped(current, 1)
      if (current === date) {
        return true
      }
      steps++
    }
    return false
  }

  let current = anchor
  let steps = 0
  while (current > date && steps < MAX_PERIOD_STEPS) {
    current = addMonthsClamped(current, -1)
    if (current === date) {
      return true
    }
    steps++
  }
  return false
}

// ——— Calendar week (Sunday–Saturday, not tied to pay period) ———

function startOfCalendarWeek(date: Date): Date {
  const d = new Date(date)
  d.setDate(d.getDate() - d.getDay())
  d.setHours(0, 0, 0, 0)
  return d
}

function endOfCalendarWeek(weekStart: Date): Date {
  const d = new Date(weekStart)
  d.setDate(d.getDate() + 6)
  d.setHours(23, 59, 59, 999)
  return d
}

export function getCalendarWeekForDate(referenceDate: Date | string): DateRange {
  const date = typeof referenceDate === 'string' ? parseDateString(referenceDate) : referenceDate
  const start = startOfCalendarWeek(date)
  const end = endOfCalendarWeek(start)
  return { start: toDateString(start), end: toDateString(end) }
}

export function getCurrentCalendarWeek(referenceDate = new Date()): DateRange {
  return getCalendarWeekForDate(referenceDate)
}

export function getPreviousCalendarWeek(referenceDate = new Date()): DateRange {
  const currentStart = startOfCalendarWeek(referenceDate)
  const prevStart = new Date(currentStart)
  prevStart.setDate(prevStart.getDate() - 7)
  const prevEnd = endOfCalendarWeek(prevStart)
  return { start: toDateString(prevStart), end: toDateString(prevEnd) }
}

export function isDateInCalendarWeek(date: string, week?: DateRange): boolean {
  const bounds = week ?? getCalendarWeekForDate(date)
  return isDateInRange(date, bounds)
}
