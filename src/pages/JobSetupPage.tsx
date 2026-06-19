import { IconChevronLeft } from '@tabler/icons-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { NumberPad } from '@/components/NumberPad'
import { EditableChipList } from '@/components/settings/EditableChipList'
import { PadField } from '@/components/settings/PadField'
import { jobRepository, settingsRepository } from '@/data/repositories'
import type { PayPeriodFrequency } from '@/data/types'
import {
  appendWageEntry,
  createEmptyJobForm,
  currentWageRate,
  formToJob,
  jobToForm,
  validateJobForm,
  type JobFormState,
} from '@/lib/jobSetup'
import { formatCurrency, parseMoneyInput } from '@/lib/format'
import { toDateString } from '@/lib/period'

type PadFieldId = 'tax_percent' | 'wage_rate'

export function JobSetupPage() {
  const location = useLocation()
  const { jobId } = useParams<{ jobId: string }>()
  const isNew = location.pathname.endsWith('/new')
  const navigate = useNavigate()

  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [existingJobCount, setExistingJobCount] = useState(0)
  const [form, setForm] = useState<JobFormState>(createEmptyJobForm)
  const [sectionDraft, setSectionDraft] = useState('')
  const [shiftTypeDraft, setShiftTypeDraft] = useState('')
  const [activePadField, setActivePadField] = useState<PadFieldId | null>(null)
  const [pendingWageRate, setPendingWageRate] = useState('')
  const [wageDatePromptOpen, setWageDatePromptOpen] = useState(false)
  const [wageEffectiveDate, setWageEffectiveDate] = useState(() => toDateString(new Date()))
  const [isInitialWage, setIsInitialWage] = useState(false)

  const load = useCallback(async () => {
    const allJobs = await jobRepository.getAll()
    setExistingJobCount(allJobs.length)

    if (isNew) {
      setForm(createEmptyJobForm())
      setLoading(false)
      return
    }

    if (!jobId) {
      setError('Job not found.')
      setLoading(false)
      return
    }
    const job = await jobRepository.getById(jobId)
    if (!job) {
      setError('Job not found.')
      setLoading(false)
      return
    }
    setForm(jobToForm(job))
    setLoading(false)
  }, [isNew, jobId])

  useEffect(() => {
    void load()
  }, [load])

  function openWagePad(initial = false) {
    setIsInitialWage(initial)
    setPendingWageRate('')
    setActivePadField('wage_rate')
  }

  function closePad() {
    setActivePadField(null)
  }

  function finishWagePad() {
    if (pendingWageRate === '') {
      closePad()
      return
    }
    closePad()
    setWageEffectiveDate(toDateString(new Date()))
    setWageDatePromptOpen(true)
  }

  function confirmWageEntry() {
    const rate = parseMoneyInput(pendingWageRate)
    setForm((prev) => ({
      ...prev,
      wageHistory: appendWageEntry(prev.wageHistory, rate, wageEffectiveDate),
    }))
    setWageDatePromptOpen(false)
    setPendingWageRate('')
  }

  function addListItem(
    key: 'sections' | 'shiftTypes',
    draft: string,
    clear: () => void,
  ) {
    const trimmed = draft.trim()
    if (!trimmed) return
    setForm((prev) => {
      const list = prev[key]
      if (list.includes(trimmed)) return prev
      return { ...prev, [key]: [...list, trimmed] }
    })
    clear()
  }

  async function handleSave() {
    const validationError = validateJobForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    setError(null)
    try {
      const existing = isNew ? null : await jobRepository.getById(jobId!)
      const job = formToJob(form, existing ?? null, existingJobCount)
      await jobRepository.save(job)
      if (isNew) {
        await settingsRepository.setSelectedJobId(job.id)
      }
      navigate('/settings')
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

  const wageRate = currentWageRate(form.wageHistory)

  return (
    <div
      className={[
        'flex flex-col gap-4 px-card-pad py-6',
        activePadField != null ? 'pb-80' : '',
      ].join(' ')}
    >
      <header className="flex items-center gap-3">
        <Link
          to="/settings"
          className="flex h-9 w-9 items-center justify-center rounded-pill bg-elevated text-text-muted"
          aria-label="Back to settings"
        >
          <IconChevronLeft size={20} stroke={1.75} />
        </Link>
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-text-primary">
            {isNew ? 'Add job' : 'Edit job'}
          </h1>
          <p className="text-sm text-text-muted">Job setup</p>
        </div>
      </header>

      {error && (
        <p className="rounded-tile border border-over/30 bg-elevated px-3 py-2 text-sm text-over">
          {error}
        </p>
      )}

      <label className="block">
        <span className="text-sm text-text-muted">Job name</span>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Whalesbone"
          className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 text-base text-text-primary"
        />
      </label>

      <label className="flex items-center justify-between gap-3 rounded-card border border-hairline bg-surface p-card-pad">
        <div>
          <span className="font-medium text-text-primary">Hourly wage</span>
          <p className="mt-0.5 text-xs text-text-tertiary">
            Tips-only jobs hide paycheck and pay-period fields.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={form.hasHourlyWage}
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              hasHourlyWage: !prev.hasHourlyWage,
            }))
          }
          className={[
            'relative h-7 w-12 shrink-0 rounded-pill transition-colors',
            form.hasHourlyWage ? 'bg-accent' : 'bg-elevated',
          ].join(' ')}
        >
          <span
            className={[
              'absolute top-0.5 h-6 w-6 rounded-full bg-text-primary transition-transform',
              form.hasHourlyWage ? 'translate-x-[1.35rem]' : 'translate-x-0.5',
            ].join(' ')}
          />
        </button>
      </label>

      {form.hasHourlyWage && (
        <section className="rounded-card border border-hairline bg-surface p-card-pad">
          <h2 className="font-display text-base font-semibold text-text-primary">Wage history</h2>
          <p className="mt-1 text-xs text-text-tertiary">
            Rate changes append a new entry with an effective date — prior rates are never overwritten.
          </p>

          {form.wageHistory.length === 0 ? (
            <div className="mt-3">
              <PadField
                id="initial_wage"
                label="Initial hourly rate"
                value={pendingWageRate}
                active={activePadField === 'wage_rate'}
                variant="wage"
                onFocus={() => openWagePad(true)}
              />
              <p className="mt-2 text-xs text-text-muted">$0.00 is allowed.</p>
            </div>
          ) : (
            <>
              <ul className="mt-3 flex flex-col gap-2">
                {[...form.wageHistory]
                  .sort((a, b) => b.effective_date.localeCompare(a.effective_date))
                  .map((entry) => (
                    <li
                      key={`${entry.effective_date}-${entry.hourly_rate}`}
                      className="flex items-center justify-between rounded-tile bg-elevated px-3 py-2"
                    >
                      <span className="font-numeric text-sm text-text-muted">{entry.effective_date}</span>
                      <span className="font-numeric text-sm font-semibold text-text-primary">
                        {formatCurrency(entry.hourly_rate)}/hr
                      </span>
                    </li>
                  ))}
              </ul>
              {wageRate != null && (
                <p className="mt-2 text-sm text-text-muted">
                  Current rate:{' '}
                  <span className="font-numeric font-semibold text-text-primary">
                    {formatCurrency(wageRate)}/hr
                  </span>
                </p>
              )}
              <button
                type="button"
                onClick={() => openWagePad(false)}
                className="mt-3 rounded-tile border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary"
              >
                Change wage
              </button>
            </>
          )}
        </section>
      )}

      <section className="rounded-card border border-hairline bg-surface p-card-pad">
        <EditableChipList
          label="Sections"
          items={form.sections}
          draft={sectionDraft}
          placeholder="e.g. Patio"
          onDraftChange={setSectionDraft}
          onAdd={() => addListItem('sections', sectionDraft, () => setSectionDraft(''))}
          onRemove={(item) =>
            setForm((prev) => ({
              ...prev,
              sections: prev.sections.filter((s) => s !== item),
            }))
          }
        />
      </section>

      <section className="rounded-card border border-hairline bg-surface p-card-pad">
        <EditableChipList
          label="Shift types"
          items={form.shiftTypes}
          draft={shiftTypeDraft}
          placeholder="e.g. Night"
          onDraftChange={setShiftTypeDraft}
          onAdd={() => addListItem('shiftTypes', shiftTypeDraft, () => setShiftTypeDraft(''))}
          onRemove={(item) =>
            setForm((prev) => ({
              ...prev,
              shiftTypes: prev.shiftTypes.filter((s) => s !== item),
            }))
          }
        />
      </section>

      <section className="rounded-card border border-hairline bg-surface p-card-pad">
        <PadField
          id="tax_percent"
          label="Tax set-aside %"
          value={form.taxPercent}
          active={activePadField === 'tax_percent'}
          variant="percent"
          onFocus={() => setActivePadField('tax_percent')}
        />
        <p className="mt-2 text-xs text-text-tertiary">
          Your own target — the app never suggests a percentage.
        </p>
      </section>

      {form.hasHourlyWage && (
        <section className="rounded-card border border-hairline bg-surface p-card-pad">
          <h2 className="font-display text-base font-semibold text-text-primary">Pay period</h2>
          <div className="mt-3 flex flex-col gap-3">
            <label className="block">
              <span className="text-sm text-text-muted">Next payday</span>
              <input
                type="date"
                value={form.payPeriod.next_payday}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    payPeriod: { ...prev.payPeriod, next_payday: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
              />
            </label>
            <label className="block">
              <span className="text-sm text-text-muted">Period from</span>
              <input
                type="date"
                value={form.payPeriod.period_from}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    payPeriod: { ...prev.payPeriod, period_from: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
              />
            </label>
            <label className="block">
              <span className="text-sm text-text-muted">Period to</span>
              <input
                type="date"
                value={form.payPeriod.period_to}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    payPeriod: { ...prev.payPeriod, period_to: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
              />
            </label>
            <label className="block">
              <span className="text-sm text-text-muted">Frequency</span>
              <select
                value={form.payPeriod.frequency}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    payPeriod: {
                      ...prev.payPeriod,
                      frequency: e.target.value as PayPeriodFrequency,
                    },
                  }))
                }
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 text-base text-text-primary"
              >
                <option value="weekly">Weekly</option>
                <option value="bi-weekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving}
        className="rounded-card bg-accent py-3.5 text-sm font-semibold text-on-accent disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save job'}
      </button>

      {wageDatePromptOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-card border border-hairline bg-surface p-card-pad">
            <h3 className="font-display text-lg font-semibold text-text-primary">
              {isInitialWage ? 'When does this rate start?' : 'Effective date for new rate'}
            </h3>
            <p className="mt-1 text-sm text-text-muted">
              {formatCurrency(parseMoneyInput(pendingWageRate))}/hr begins on:
            </p>
            <input
              type="date"
              value={wageEffectiveDate}
              onChange={(e) => setWageEffectiveDate(e.target.value)}
              className="mt-3 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setWageDatePromptOpen(false)}
                className="flex-1 rounded-card border border-hairline bg-elevated py-3 text-sm font-medium text-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmWageEntry}
                className="flex-1 rounded-card bg-accent py-3 text-sm font-semibold text-on-accent"
              >
                Add rate
              </button>
            </div>
          </div>
        </div>
      )}

      <NumberPad
        open={activePadField === 'tax_percent'}
        fieldLabel="Tax set-aside %"
        value={form.taxPercent}
        variant="percent"
        isLast
        onChange={(value) => setForm((prev) => ({ ...prev, taxPercent: value }))}
        onNext={closePad}
        onDismiss={closePad}
      />

      <NumberPad
        open={activePadField === 'wage_rate'}
        fieldLabel={isInitialWage ? 'Initial hourly rate' : 'New hourly rate'}
        value={pendingWageRate}
        variant="wage"
        isLast
        onChange={setPendingWageRate}
        onNext={finishWagePad}
        onDismiss={closePad}
      />
    </div>
  )
}
