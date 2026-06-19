import { IconChevronLeft } from '@tabler/icons-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { NumberPad } from '@/components/NumberPad'
import { ExpandSection } from '@/components/shift-entry/ExpandSection'
import { MoneyField } from '@/components/shift-entry/MoneyField'
import { OwedReconciliationSection } from '@/components/shift-entry/OwedReconciliationSection'
import { jobRepository, settingsRepository, shiftRepository } from '@/data/repositories'
import { useOwedReconciliation } from '@/hooks/useOwedReconciliation'
import type { Job, ShiftEntry } from '@/data/types'
import {
  formatCurrency,
  formatHours,
  formatPercent,
  parseMoneyInput,
} from '@/lib/format'
import { getPayPeriodContainingDate, resolvePayPeriodConfig, toDateString } from '@/lib/period'
import { syncOwedItemFromShift } from '@/lib/owedMoney'
import {
  computeDeductionPercent,
  computePayPeriodGrossExpected,
  shiftHours,
  shiftsInPayPeriod,
} from '@/lib/wages'

type MoneyFieldId =
  | 'net_sales'
  | 'tips_taken_home'
  | 'tips_owed_to_me'
  | 'tax_set_aside_amount'
  | 'actual_paycheck_received'

interface FormState {
  date: string
  section: string
  shiftType: string
  startTime: string
  endTime: string
  netSales: string
  tipsTakenHome: string
  tipsOwedToMe: string
  taxSetAside: string
  isPayday: boolean
  actualPaycheck: string
}

const MONEY_FIELD_LABELS: Record<MoneyFieldId, string> = {
  net_sales: 'Net sales',
  tips_taken_home: 'Tips taken home',
  tips_owed_to_me: 'Tips owed to me',
  tax_set_aside_amount: 'Tax set-aside',
  actual_paycheck_received: 'Actual paycheck received',
}

const DEFAULT_EXPANDED = new Set(['sales', 'hours', 'details'])

function moneyToString(amount: number): string {
  if (amount === 0) return ''
  return amount.toFixed(2).replace(/\.00$/, '')
}

function shiftToForm(shift: ShiftEntry): FormState {
  return {
    date: shift.date,
    section: shift.section,
    shiftType: shift.shift_type,
    startTime: shift.start_time,
    endTime: shift.end_time,
    netSales: moneyToString(shift.net_sales),
    tipsTakenHome: moneyToString(shift.tips_taken_home),
    tipsOwedToMe: moneyToString(shift.tips_owed_to_me),
    taxSetAside: moneyToString(shift.tax_set_aside_amount),
    isPayday: shift.is_payday,
    actualPaycheck: moneyToString(shift.actual_paycheck_received ?? 0),
  }
}

function defaultForm(job: Job, date: string): FormState {
  return {
    date,
    section: job.sections[0] ?? '',
    shiftType: job.shift_types[0] ?? '',
    startTime: '17:00',
    endTime: '23:00',
    netSales: '',
    tipsTakenHome: '',
    tipsOwedToMe: '',
    taxSetAside: '',
    isPayday: false,
    actualPaycheck: '',
  }
}

function getFormMoneyValue(form: FormState, field: MoneyFieldId): string {
  switch (field) {
    case 'net_sales':
      return form.netSales
    case 'tips_taken_home':
      return form.tipsTakenHome
    case 'tips_owed_to_me':
      return form.tipsOwedToMe
    case 'tax_set_aside_amount':
      return form.taxSetAside
    case 'actual_paycheck_received':
      return form.actualPaycheck
  }
}

function setFormMoneyValue(form: FormState, field: MoneyFieldId, value: string): FormState {
  switch (field) {
    case 'net_sales':
      return { ...form, netSales: value }
    case 'tips_taken_home':
      return { ...form, tipsTakenHome: value }
    case 'tips_owed_to_me':
      return { ...form, tipsOwedToMe: value }
    case 'tax_set_aside_amount':
      return { ...form, taxSetAside: value }
    case 'actual_paycheck_received':
      return { ...form, actualPaycheck: value }
  }
}

export function ShiftEntryPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const shiftId = searchParams.get('shiftId')
  const dateParam = searchParams.get('date')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [job, setJob] = useState<Job | null>(null)
  const [jobShifts, setJobShifts] = useState<ShiftEntry[]>([])
  const [existingShift, setExistingShift] = useState<ShiftEntry | null>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(DEFAULT_EXPANDED)
  const [activeField, setActiveField] = useState<MoneyFieldId | null>(null)
  const [editingOwedId, setEditingOwedId] = useState<string | null>(null)
  const [editingOwedValue, setEditingOwedValue] = useState('')

  const entryDate = form?.date ?? dateParam ?? toDateString(new Date())
  const {
    items: outstandingOwed,
    markReceived,
    updateAmount,
  } = useOwedReconciliation(jobId, entryDate)

  const load = useCallback(async () => {
    if (!jobId) return
    setLoading(true)
    try {
      const [loadedJob, shifts, selectedId] = await Promise.all([
        jobRepository.getById(jobId),
        shiftRepository.getByJobId(jobId),
        settingsRepository.getSelectedJobId(),
      ])

      if (loadedJob && loadedJob.id !== selectedId) {
        await settingsRepository.setSelectedJobId(loadedJob.id)
      }

      const date = dateParam ?? toDateString(new Date())
      const existing = shiftId ? shifts.find((s) => s.id === shiftId) : undefined

      setJob(loadedJob ?? null)
      setJobShifts(shifts)
      setExistingShift(existing ?? null)
      setForm(existing ? shiftToForm(existing) : loadedJob ? defaultForm(loadedJob, date) : null)
    } finally {
      setLoading(false)
    }
  }, [jobId, shiftId, dateParam])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (outstandingOwed.length > 0) {
      setExpanded((prev) => new Set(prev).add('owed'))
    }
  }, [outstandingOwed.length])

  const showPayday = Boolean(job?.has_hourly_wage)

  const moneyFieldOrder = useMemo((): MoneyFieldId[] => {
    const fields: MoneyFieldId[] = [
      'net_sales',
      'tips_taken_home',
      'tips_owed_to_me',
      'tax_set_aside_amount',
    ]
    if (showPayday && form?.isPayday) {
      fields.push('actual_paycheck_received')
    }
    return fields
  }, [showPayday, form?.isPayday])

  const totalHours = useMemo(() => {
    if (!form) return 0
    return shiftHours(form.startTime, form.endTime)
  }, [form])

  const grossExpected = useMemo(() => {
    if (!job || !form || !showPayday || !form.isPayday) return 0
    const period = getPayPeriodContainingDate(resolvePayPeriodConfig(job), form.date)
    const periodShifts = shiftsInPayPeriod(jobShifts, period)
    return computePayPeriodGrossExpected(job, periodShifts, {
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      shiftId: existingShift?.id,
    })
  }, [job, form, showPayday, jobShifts, existingShift?.id])

  const deductionPercent = useMemo(() => {
    if (!form || !form.isPayday) return null
    return computeDeductionPercent(grossExpected, parseMoneyInput(form.actualPaycheck))
  }, [form, grossExpected])

  function toggleSection(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function openField(field: MoneyFieldId) {
    setActiveField(field)
    if (field === 'actual_paycheck_received') {
      setExpanded((prev) => new Set(prev).add('payday'))
    }
    if (['net_sales', 'tips_taken_home', 'tips_owed_to_me'].includes(field)) {
      setExpanded((prev) => new Set(prev).add('sales'))
    }
    if (field === 'tax_set_aside_amount') {
      setExpanded((prev) => new Set(prev).add('tax'))
    }
  }

  function closePad() {
    setActiveField(null)
    setEditingOwedId(null)
    setEditingOwedValue('')
  }

  function startEditOwed(id: string) {
    const item = outstandingOwed.find((owed) => owed.id === id)
    if (!item) return
    setActiveField(null)
    setEditingOwedId(id)
    setEditingOwedValue(item.amount > 0 ? item.amount.toFixed(2).replace(/\.00$/, '') : '')
    setExpanded((prev) => new Set(prev).add('owed'))
  }

  async function finishEditOwed() {
    if (!editingOwedId) return
    await updateAmount(editingOwedId, parseMoneyInput(editingOwedValue))
    closePad()
  }

  function updateActiveValue(value: string) {
    if (!form || !activeField) return
    setForm(setFormMoneyValue(form, activeField, value))
  }

  function advanceField() {
    if (!activeField) return
    const index = moneyFieldOrder.indexOf(activeField)
    if (index < 0 || index >= moneyFieldOrder.length - 1) {
      closePad()
      return
    }
    setActiveField(moneyFieldOrder[index + 1])
  }

  async function handleSave() {
    if (!job || !form || !jobId) return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const actual = parseMoneyInput(form.actualPaycheck)
      const gross = showPayday && form.isPayday ? grossExpected : undefined
      const deduction =
        gross != null && form.isPayday ? computeDeductionPercent(gross, actual) : undefined

      const shift: ShiftEntry = {
        id: existingShift?.id ?? crypto.randomUUID(),
        job_id: jobId,
        date: form.date,
        section: form.section,
        shift_type: form.shiftType,
        start_time: form.startTime,
        end_time: form.endTime,
        net_sales: parseMoneyInput(form.netSales),
        tips_taken_home: parseMoneyInput(form.tipsTakenHome),
        tips_owed_to_me: parseMoneyInput(form.tipsOwedToMe),
        tax_set_aside_amount: parseMoneyInput(form.taxSetAside),
        is_payday: showPayday ? form.isPayday : false,
        gross_expected: gross ?? undefined,
        actual_paycheck_received:
          showPayday && form.isPayday ? actual : undefined,
        deduction_percent: deduction ?? undefined,
        created_at: existingShift?.created_at ?? now,
        updated_at: now,
      }

      await shiftRepository.save(shift)
      await syncOwedItemFromShift(shift)
      navigate('/calendar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="px-card-pad py-6">
        <div className="h-8 w-48 animate-pulse rounded bg-elevated" />
      </div>
    )
  }

  if (!job || !form) {
    return (
      <div className="px-card-pad py-6">
        <p className="text-sm text-text-muted">Job not found.</p>
        <Link to="/jobs" className="mt-4 inline-block text-sm text-accent">
          Back to jobs
        </Link>
      </div>
    )
  }

  if (!job.setup_complete) {
    return (
      <div className="px-card-pad py-6">
        <p className="text-sm text-text-muted">Complete job setup before logging shifts.</p>
        <Link to="/settings" className="mt-4 inline-block text-sm text-accent">
          Go to settings
        </Link>
      </div>
    )
  }

  const padOpen = activeField != null || editingOwedId != null
  const activeIndex = activeField ? moneyFieldOrder.indexOf(activeField) : -1
  const padValue = editingOwedId != null ? editingOwedValue : activeField ? getFormMoneyValue(form, activeField) : ''
  const padLabel = editingOwedId != null ? 'Edit owed amount' : activeField ? MONEY_FIELD_LABELS[activeField] : ''

  return (
    <div
      className={[
        'flex flex-col gap-3 px-card-pad py-6 transition-[padding]',
        padOpen ? 'pb-80' : '',
      ].join(' ')}
    >
      <header className="flex items-center gap-3">
        <Link
          to="/calendar"
          className="flex h-9 w-9 items-center justify-center rounded-pill bg-elevated text-text-muted"
          aria-label="Back"
        >
          <IconChevronLeft size={20} stroke={1.75} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-semibold tracking-tight text-text-primary">{job.name}</h1>
          <p className="text-sm text-text-muted">{existingShift ? 'Edit shift' : 'New shift'}</p>
        </div>
      </header>

      <ExpandSection
        title="Sales & Tips"
        expanded={expanded.has('sales')}
        onToggle={() => toggleSection('sales')}
      >
        <div className="flex flex-col gap-3">
          <MoneyField
            id="net_sales"
            label="Net sales"
            value={form.netSales}
            active={activeField === 'net_sales'}
            onFocus={() => openField('net_sales')}
          />
          <MoneyField
            id="tips_taken_home"
            label="Tips taken home"
            value={form.tipsTakenHome}
            active={activeField === 'tips_taken_home'}
            onFocus={() => openField('tips_taken_home')}
          />
          <MoneyField
            id="tips_owed_to_me"
            label="Tips owed to me"
            value={form.tipsOwedToMe}
            active={activeField === 'tips_owed_to_me'}
            onFocus={() => openField('tips_owed_to_me')}
          />
        </div>
      </ExpandSection>

      <OwedReconciliationSection
        items={outstandingOwed}
        expanded={expanded.has('owed')}
        onToggle={() => toggleSection('owed')}
        onMarkReceived={(id) => void markReceived(id)}
        onEditTotal={startEditOwed}
      />

      <ExpandSection
        title="Hours"
        expanded={expanded.has('hours')}
        onToggle={() => toggleSection('hours')}
      >
        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="text-sm text-text-muted">Start time</span>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
            />
          </label>
          <label className="block">
            <span className="text-sm text-text-muted">End time</span>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
            />
          </label>
          <div className="rounded-tile bg-glass px-3 py-2.5">
            <p className="text-xs text-text-muted">Total hours</p>
            <p className="font-numeric text-lg font-semibold text-text-primary">{formatHours(totalHours)}</p>
          </div>
        </div>
      </ExpandSection>

      <ExpandSection
        title="Details"
        expanded={expanded.has('details')}
        onToggle={() => toggleSection('details')}
      >
        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="text-sm text-text-muted">Section</span>
            <select
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 text-base text-text-primary"
            >
              {job.sections.map((section) => (
                <option key={section} value={section}>
                  {section}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm text-text-muted">Shift type</span>
            <select
              value={form.shiftType}
              onChange={(e) => setForm({ ...form, shiftType: e.target.value })}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 text-base text-text-primary"
            >
              {job.shift_types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm text-text-muted">Date</span>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
            />
          </label>
        </div>
      </ExpandSection>

      <ExpandSection
        title="Tax Set-Aside"
        expanded={expanded.has('tax')}
        onToggle={() => toggleSection('tax')}
      >
        <MoneyField
          id="tax_set_aside_amount"
          label="Amount"
          value={form.taxSetAside}
          active={activeField === 'tax_set_aside_amount'}
          onFocus={() => openField('tax_set_aside_amount')}
        />
        <p className="mt-2 text-xs text-text-tertiary">
          Your target: {job.tax_set_aside_percent}% — you enter the amount, not the app.
        </p>
      </ExpandSection>

      <ExpandSection
        title="Payday"
        expanded={expanded.has('payday')}
        onToggle={() => toggleSection('payday')}
        hidden={!showPayday}
      >
        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-text-primary">This shift is a payday</span>
          <button
            type="button"
            role="switch"
            aria-checked={form.isPayday}
            onClick={() => setForm({ ...form, isPayday: !form.isPayday })}
            className={[
              'relative h-7 w-12 rounded-pill transition-colors',
              form.isPayday ? 'bg-accent' : 'bg-elevated',
            ].join(' ')}
          >
            <span
              className={[
                'absolute top-0.5 h-6 w-6 rounded-full bg-text-primary transition-transform',
                form.isPayday ? 'translate-x-[1.35rem]' : 'translate-x-0.5',
              ].join(' ')}
            />
          </button>
        </label>

        {form.isPayday && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="rounded-tile bg-glass px-3 py-2.5">
              <p className="text-xs text-text-muted">Gross expected (this pay period)</p>
              <p className="font-numeric text-lg font-semibold text-text-primary">{formatCurrency(grossExpected)}</p>
            </div>
            <MoneyField
              id="actual_paycheck_received"
              label="Actual paycheck received"
              value={form.actualPaycheck}
              active={activeField === 'actual_paycheck_received'}
              onFocus={() => openField('actual_paycheck_received')}
            />
            <div className="rounded-tile bg-glass px-3 py-2.5">
              <p className="text-xs text-text-muted">Deduction %</p>
              <p
                className={[
                  'font-numeric text-lg font-semibold',
                  deductionPercent != null && deductionPercent > 0 ? 'text-over' : 'text-text-primary',
                ].join(' ')}
              >
                {formatPercent(deductionPercent)}
              </p>
            </div>
          </div>
        )}
      </ExpandSection>

      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving}
        className="mt-2 rounded-card bg-accent py-3.5 text-sm font-semibold text-on-accent disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save shift'}
      </button>

      <NumberPad
        open={padOpen}
        fieldLabel={padLabel}
        value={padValue}
        isLast={editingOwedId != null || activeIndex === moneyFieldOrder.length - 1}
        onChange={editingOwedId != null ? setEditingOwedValue : updateActiveValue}
        onNext={editingOwedId != null ? () => void finishEditOwed() : advanceField}
        onDismiss={closePad}
      />
    </div>
  )
}
