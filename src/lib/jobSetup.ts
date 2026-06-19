import type { Job, PayPeriodConfig, WageHistoryEntry } from '@/data/types'
import { parseMoneyInput } from '@/lib/format'
import { getJobColorDot } from '@/lib/jobColors'
import { createDefaultPayPeriodConfig, toDateString } from '@/lib/period'

export interface JobFormState {
  name: string
  hasHourlyWage: boolean
  wageHistory: WageHistoryEntry[]
  sections: string[]
  shiftTypes: string[]
  taxPercent: string
  payPeriod: PayPeriodConfig
}

export function createEmptyJobForm(): JobFormState {
  return {
    name: '',
    hasHourlyWage: true,
    wageHistory: [],
    sections: [],
    shiftTypes: [],
    taxPercent: '25',
    payPeriod: createDefaultPayPeriodConfig(new Date()),
  }
}

export function createEmptyJobDraft(existingJobs: Job[]): Job {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    name: '',
    has_hourly_wage: true,
    wage_history: [],
    sections: [],
    shift_types: [],
    tax_set_aside_percent: 0,
    pay_period_config: createDefaultPayPeriodConfig(),
    setup_complete: false,
    color_dot: getJobColorDot(undefined, existingJobs.length),
    created_at: now,
    updated_at: now,
  }
}

export function jobToForm(job: Job): JobFormState {
  return {
    name: job.name,
    hasHourlyWage: job.has_hourly_wage,
    wageHistory: [...job.wage_history].sort((a, b) =>
      b.effective_date.localeCompare(a.effective_date),
    ),
    sections: [...job.sections],
    shiftTypes: [...job.shift_types],
    taxPercent: job.tax_set_aside_percent > 0 ? String(job.tax_set_aside_percent) : '',
    payPeriod: job.pay_period_config ?? createDefaultPayPeriodConfig(new Date()),
  }
}

export function formToJob(
  form: JobFormState,
  existing: Job | null,
  colorIndex: number,
): Job {
  const now = new Date().toISOString()
  const taxPercent = parseMoneyInput(form.taxPercent)

  const draft: Job = {
    id: existing?.id ?? crypto.randomUUID(),
    name: form.name.trim(),
    has_hourly_wage: form.hasHourlyWage,
    wage_history: form.hasHourlyWage
      ? [...form.wageHistory].sort((a, b) => a.effective_date.localeCompare(b.effective_date))
      : [],
    sections: form.sections,
    shift_types: form.shiftTypes,
    tax_set_aside_percent: taxPercent,
    pay_period_config: form.hasHourlyWage ? form.payPeriod : undefined,
    setup_complete: false,
    color_dot: existing?.color_dot ?? getJobColorDot(undefined, colorIndex),
    created_at: existing?.created_at ?? now,
    updated_at: now,
  }

  return finalizeJobForSave(draft)
}

export function isJobSetupComplete(job: Pick<
  Job,
  'name' | 'has_hourly_wage' | 'wage_history' | 'sections' | 'shift_types' | 'pay_period_config'
>): boolean {
  if (!job.name.trim()) return false
  if (job.sections.length === 0) return false
  if (job.shift_types.length === 0) return false
  if (job.has_hourly_wage) {
    if (job.wage_history.length === 0) return false
    if (job.wage_history.some((entry) => entry.hourly_rate < 0)) return false
    if (!isPayPeriodConfigValid(job.pay_period_config)) return false
  }
  return true
}

export function isPayPeriodConfigValid(config: PayPeriodConfig | undefined): config is PayPeriodConfig {
  if (!config) return false
  if (!config.next_payday || !config.period_from || !config.period_to) return false
  if (config.period_from > config.period_to) return false
  return config.frequency === 'weekly' || config.frequency === 'bi-weekly' || config.frequency === 'monthly'
}

export function validateJobForm(form: JobFormState): string | null {
  if (!form.name.trim()) return 'Enter a job name.'
  if (form.sections.length === 0) return 'Add at least one section.'
  if (form.shiftTypes.length === 0) return 'Add at least one shift type.'
  if (form.hasHourlyWage && form.wageHistory.length === 0) {
    return 'Enter an hourly wage for this job.'
  }
  if (form.taxPercent === '') return 'Enter your tax set-aside target %.'
  const tax = parseMoneyInput(form.taxPercent)
  if (tax < 0 || tax > 100) return 'Tax set-aside % must be between 0 and 100.'
  if (form.hasHourlyWage) {
    if (!isPayPeriodConfigValid(form.payPeriod)) return 'Complete pay period setup.'
  }
  return null
}

export function validateJobSetup(job: Job): string | null {
  if (!job.name.trim()) return 'Enter a job name.'
  if (job.sections.length === 0) return 'Add at least one section.'
  if (job.shift_types.length === 0) return 'Add at least one shift type.'
  if (job.tax_set_aside_percent < 0) return 'Tax set-aside % cannot be negative.'
  if (job.has_hourly_wage) {
    if (job.wage_history.length === 0) return 'Enter an hourly wage.'
    if (job.wage_history.some((entry) => entry.hourly_rate < 0)) {
      return 'Hourly wage cannot be negative.'
    }
    if (!isPayPeriodConfigValid(job.pay_period_config)) {
      return 'Complete pay period setup.'
    }
  }
  return null
}

export function finalizeJobForSave(job: Job): Job {
  return {
    ...job,
    name: job.name.trim(),
    setup_complete: isJobSetupComplete(job),
    pay_period_config: job.has_hourly_wage ? job.pay_period_config : undefined,
    wage_history: job.has_hourly_wage ? job.wage_history : [],
    updated_at: new Date().toISOString(),
  }
}

export function appendWageEntry(
  history: WageHistoryEntry[],
  rate: number,
  effectiveDate: string,
): WageHistoryEntry[] {
  return [...history, { effective_date: effectiveDate, hourly_rate: rate }].sort((a, b) =>
    b.effective_date.localeCompare(a.effective_date),
  )
}

export function appendWageHistoryEntry(
  history: Job['wage_history'],
  hourlyRate: number,
  effectiveDate: string,
): Job['wage_history'] {
  const next = [...history, { effective_date: effectiveDate, hourly_rate: hourlyRate }]
  return next.sort((a, b) => a.effective_date.localeCompare(b.effective_date))
}

export function currentWageRate(history: WageHistoryEntry[]): number | null {
  if (history.length === 0) return null
  const sorted = [...history].sort((a, b) => b.effective_date.localeCompare(a.effective_date))
  return sorted[0].hourly_rate
}

export function getLatestWageRate(job: Job): number | null {
  if (!job.has_hourly_wage || job.wage_history.length === 0) return null
  return currentWageRate(job.wage_history)
}

export function defaultEffectiveDate(): string {
  return toDateString(new Date())
}
