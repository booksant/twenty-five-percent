export type PayPeriodFrequency = 'weekly' | 'bi-weekly' | 'monthly'

export interface PayPeriodConfig {
  next_payday: string
  period_from: string
  period_to: string
  frequency: PayPeriodFrequency
}

export interface WageHistoryEntry {
  effective_date: string
  hourly_rate: number
}

export interface Job {
  id: string
  name: string
  has_hourly_wage: boolean
  wage_history: WageHistoryEntry[]
  sections: string[]
  shift_types: string[]
  tax_set_aside_percent: number
  pay_period_config?: PayPeriodConfig
  setup_complete: boolean
  color_dot?: string
  created_at: string
  updated_at: string
}

export interface ShiftEntry {
  id: string
  job_id: string
  date: string
  section: string
  shift_type: string
  start_time: string
  end_time: string
  net_sales: number
  tips_taken_home: number
  tips_owed_to_me: number
  tax_set_aside_amount: number
  is_payday: boolean
  gross_expected?: number
  actual_paycheck_received?: number
  deduction_percent?: number
  created_at: string
  updated_at: string
}

export interface OwedMoneyItem {
  id: string
  job_id: string
  original_date_owed: string
  amount: number
  received: boolean
  received_on_date?: string
}

export interface UserProfile {
  display_name: string
  initials?: string
}

export interface AppSettings {
  theme: 'dark' | 'light'
  pin_hash?: string
  selected_job_id: string | null
}

export interface AppState {
  profile: UserProfile
  settings: AppSettings
  jobs: Job[]
  shifts: ShiftEntry[]
  owed_items: OwedMoneyItem[]
}
