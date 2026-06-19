/**
 * Dev-only scaffolding — remove before launch.
 * Populates IndexedDB with sample jobs, shifts, and owed items for UI development.
 */

import { jobRepository, owedRepository, shiftRepository } from '@/data/repositories'
import { settingsRepository } from '@/data/repositories/settingsRepository'
import { idbDelete, idbGetAll } from '@/data/storage/indexedDB'
import {
  addDays,
  getPayPeriodContainingDate,
  isPayday,
  toDateString,
  type DateRange,
} from '@/lib/period'
import type { Job, OwedMoneyItem, PayPeriodConfig, ShiftEntry } from '@/data/types'

const IS_DEV = import.meta.env.DEV

const WEEKS_OF_HISTORY = 6
const MS_PER_DAY = 24 * 60 * 60 * 1000

function id(prefix: string, ...parts: (string | number)[]): string {
  return `seed-${prefix}-${parts.join('-')}`
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function shiftHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number)
  const [eh, em] = endTime.split(':').map(Number)
  let startMins = sh * 60 + sm
  let endMins = eh * 60 + em
  if (endMins <= startMins) endMins += 24 * 60
  return (endMins - startMins) / 60
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function pick<T>(items: T[], seed: number): T {
  return items[Math.floor(pseudoRandom(seed) * items.length)]
}

function range(min: number, max: number, seed: number): number {
  return min + pseudoRandom(seed) * (max - min)
}

function createPayPeriodConfig(
  frequency: PayPeriodConfig['frequency'],
  referenceDate: Date,
): PayPeriodConfig {
  const nextPayday = toDateString(referenceDate)
  const periodDays = frequency === 'bi-weekly' ? 13 : 6
  return {
    next_payday: nextPayday,
    period_from: addDays(nextPayday, -periodDays),
    period_to: nextPayday,
    frequency,
  }
}

interface JobSeedConfig {
  key: string
  name: string
  hasHourlyWage: boolean
  hourlyRate?: number
  sections: string[]
  shiftTypes: string[]
  taxPercent: number
  frequency: PayPeriodConfig['frequency']
  colorDot: string
  shiftTimes: Record<string, { start: string; end: string }>
  workProbability: number
}

const JOB_CONFIGS: JobSeedConfig[] = [
  {
    key: 'whalesbone',
    name: 'Whalesbone',
    hasHourlyWage: true,
    hourlyRate: 16.55,
    sections: ['Patio', 'Bar', 'Main'],
    shiftTypes: ['Day', 'Night'],
    taxPercent: 25,
    frequency: 'weekly',
    colorDot: '#9b6dff',
    shiftTimes: {
      Day: { start: '11:00', end: '19:00' },
      Night: { start: '17:00', end: '01:00' },
    },
    workProbability: 0.58,
  },
  {
    key: 'keg',
    name: 'The Keg',
    hasHourlyWage: true,
    hourlyRate: 15.0,
    sections: ['Lounge', 'Dining'],
    shiftTypes: ['Lunch', 'Dinner'],
    taxPercent: 22,
    frequency: 'bi-weekly',
    colorDot: '#6c8cff',
    shiftTimes: {
      Lunch: { start: '11:00', end: '15:30' },
      Dinner: { start: '16:30', end: '23:30' },
    },
    workProbability: 0.55,
  },
  {
    key: 'catering',
    name: 'Catering',
    hasHourlyWage: false,
    sections: ['Events'],
    shiftTypes: ['Day'],
    taxPercent: 20,
    frequency: 'weekly',
    colorDot: '#46d6a0',
    shiftTimes: {
      Day: { start: '09:00', end: '17:00' },
    },
    workProbability: 0.35,
  },
]

function buildJob(config: JobSeedConfig, historyStart: string, now: string): Job {
  const payPeriodConfig = createPayPeriodConfig(config.frequency, new Date())
  return {
    id: id('job', config.key),
    name: config.name,
    has_hourly_wage: config.hasHourlyWage,
    wage_history: config.hasHourlyWage
      ? [{ effective_date: historyStart, hourly_rate: config.hourlyRate! }]
      : [],
    sections: config.sections,
    shift_types: config.shiftTypes,
    tax_set_aside_percent: config.taxPercent,
    pay_period_config: payPeriodConfig,
    setup_complete: true,
    color_dot: config.colorDot,
    created_at: now,
    updated_at: now,
  }
}

function shiftsInPayPeriod(shifts: ShiftEntry[], period: DateRange): ShiftEntry[] {
  return shifts.filter((s) => s.date >= period.start && s.date <= period.end)
}

function grossForPeriod(job: Job, shifts: ShiftEntry[], period: DateRange): number {
  if (!job.has_hourly_wage || job.wage_history.length === 0) return 0
  const rate = job.wage_history[0].hourly_rate
  const periodShifts = shiftsInPayPeriod(shifts, period)
  const hours = periodShifts.reduce((sum, s) => sum + shiftHours(s.start_time, s.end_time), 0)
  return round2(hours * rate)
}

function buildShiftsForJob(
  job: Job,
  config: JobSeedConfig,
  today: Date,
  now: string,
): { shifts: ShiftEntry[]; owedItems: OwedMoneyItem[] } {
  const shifts: ShiftEntry[] = []
  const owedCandidates: { date: string; amount: number }[] = []
  const totalDays = WEEKS_OF_HISTORY * 7

  for (let dayOffset = totalDays; dayOffset >= 0; dayOffset--) {
    const date = toDateString(new Date(today.getTime() - dayOffset * MS_PER_DAY))
    const seed = dayOffset * 17 + config.key.length * 31

    if (pseudoRandom(seed) > config.workProbability) continue

    const shiftType = pick(config.shiftTypes, seed + 1)
    const section = pick(config.sections, seed + 2)
    const times = config.shiftTimes[shiftType]
    const tipsTakenHome = round2(range(80, 320, seed + 3))
    const tipsOwed = pseudoRandom(seed + 4) < 0.22 ? round2(range(25, 95, seed + 5)) : 0
    const tipRate = range(0.14, 0.22, seed + 6)
    const netSales = round2(tipsTakenHome / tipRate)
    const taxSetAside = round2((tipsTakenHome * config.taxPercent) / 100)

    shifts.push({
      id: id('shift', config.key, date),
      job_id: job.id,
      date,
      section,
      shift_type: shiftType,
      start_time: times.start,
      end_time: times.end,
      net_sales: netSales,
      tips_taken_home: tipsTakenHome,
      tips_owed_to_me: tipsOwed,
      tax_set_aside_amount: taxSetAside,
      is_payday: false,
      created_at: now,
      updated_at: now,
    })

    if (tipsOwed > 0 && dayOffset > 7) {
      owedCandidates.push({ date, amount: tipsOwed })
    }
  }

  if (job.has_hourly_wage && job.pay_period_config) {
    const payConfig = job.pay_period_config
    for (let week = 1; week <= WEEKS_OF_HISTORY; week++) {
      const paydayDate = addDays(payConfig.next_payday, -week * (payConfig.frequency === 'bi-weekly' ? 14 : 7))
      if (!isPayday(paydayDate, payConfig)) continue

      const period = getPayPeriodContainingDate(payConfig, paydayDate)
      const gross = grossForPeriod(job, shifts, period)
      if (gross <= 0) continue

      const deductionRate = range(0.18, 0.28, week * 41 + config.key.length)
      const actual = round2(gross * (1 - deductionRate))
      const deductionPercent = round2(((gross - actual) / gross) * 100)

      const existing = shifts.find((s) => s.date === paydayDate)
      if (existing) {
        existing.is_payday = true
        existing.gross_expected = gross
        existing.actual_paycheck_received = actual
        existing.deduction_percent = deductionPercent
      } else {
        const shiftType = pick(config.shiftTypes, week)
        const times = config.shiftTimes[shiftType]
        shifts.push({
          id: id('shift', config.key, paydayDate, 'payday'),
          job_id: job.id,
          date: paydayDate,
          section: pick(config.sections, week + 3),
          shift_type: shiftType,
          start_time: times.start,
          end_time: times.end,
          net_sales: round2(range(900, 2200, week + 10)),
          tips_taken_home: round2(range(100, 280, week + 11)),
          tips_owed_to_me: 0,
          tax_set_aside_amount: round2(range(25, 70, week + 12)),
          is_payday: true,
          gross_expected: gross,
          actual_paycheck_received: actual,
          deduction_percent: deductionPercent,
          created_at: now,
          updated_at: now,
        })
      }
    }
  }

  shifts.sort((a, b) => a.date.localeCompare(b.date))

  const owedItems: OwedMoneyItem[] = owedCandidates
    .slice(0, 3)
    .map((item, index) => ({
      id: id('owed', config.key, index),
      job_id: job.id,
      original_date_owed: item.date,
      amount: item.amount,
      received: false,
    }))

  return { shifts, owedItems }
}

async function clearAllData(): Promise<void> {
  const [jobs, shifts, owed] = await Promise.all([
    idbGetAll<{ id: string }>('jobs'),
    idbGetAll<{ id: string }>('shifts'),
    idbGetAll<{ id: string }>('owed_items'),
  ])

  await Promise.all([
    ...jobs.map((j) => idbDelete('jobs', j.id)),
    ...shifts.map((s) => idbDelete('shifts', s.id)),
    ...owed.map((o) => idbDelete('owed_items', o.id)),
  ])
}

async function populateSeedData(): Promise<void> {
  const now = new Date().toISOString()
  const today = new Date()
  const historyStart = addDays(toDateString(today), -(WEEKS_OF_HISTORY * 7))

  const allShifts: ShiftEntry[] = []
  const allOwed: OwedMoneyItem[] = []
  const jobs: Job[] = []

  for (const config of JOB_CONFIGS) {
    const job = buildJob(config, historyStart, now)
    jobs.push(job)

    const { shifts, owedItems } = buildShiftsForJob(job, config, today, now)
    allShifts.push(...shifts)
    allOwed.push(...owedItems)

    await jobRepository.save(job)
  }

  for (const shift of allShifts) {
    await shiftRepository.save(shift)
  }
  for (const item of allOwed) {
    await owedRepository.save(item)
  }

  await settingsRepository.setSelectedJobId(jobs[0].id)
}

export function isDevSeedEnabled(): boolean {
  return IS_DEV
}

export async function maybeSeedDevData(): Promise<void> {
  if (!IS_DEV) return
  const jobs = await jobRepository.getAll()
  if (jobs.length > 0) return
  await populateSeedData()
}

export async function resetSeedData(): Promise<void> {
  if (!IS_DEV) return
  await clearAllData()
  await populateSeedData()
}
