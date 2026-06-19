import { IconX } from '@tabler/icons-react'
import type { Job } from '@/data/types'
import {
  getAvailableIncomeTypes,
  getAvailableMetrics,
  getMetricLabel,
  INCOME_TYPE_OPTIONS,
  JOB_SCOPE_OPTIONS,
  METRIC_OPTIONS,
  type DashboardFilters,
  type IncomeType,
  type JobScope,
} from '@/hooks/useDashboard'
import { getJobColorDot } from '@/lib/jobColors'

interface DashboardFilterSheetProps {
  open: boolean
  filters: DashboardFilters
  jobs: Job[]
  scopedJobs: Job[]
  onClose: () => void
  onChange: (filters: DashboardFilters) => void
}

function FilterPill({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'rounded-pill px-3 py-1.5 text-sm font-medium transition-colors',
        active ? 'bg-accent text-on-accent' : 'bg-elevated text-text-muted',
      ].join(' ')}
    >
      {label}
    </button>
  )
}

export function DashboardFilterSheet({
  open,
  filters,
  jobs,
  scopedJobs,
  onClose,
  onChange,
}: DashboardFilterSheetProps) {
  if (!open) return null

  const availableMetrics = getAvailableMetrics(scopedJobs)
  const availableIncome = getAvailableIncomeTypes(scopedJobs)

  function setMetric(metric: DashboardFilters['metric']) {
    onChange({ ...filters, metric })
  }

  function setIncomeType(incomeType: IncomeType) {
    onChange({ ...filters, incomeType })
  }

  function setJobScope(jobScope: JobScope) {
    onChange({
      ...filters,
      jobScope,
      chosenJobIds: jobScope === 'choose' ? jobs.map((j) => j.id) : filters.chosenJobIds,
    })
  }

  function toggleChosenJob(jobId: string) {
    const next = filters.chosenJobIds.includes(jobId)
      ? filters.chosenJobIds.filter((id) => id !== jobId)
      : [...filters.chosenJobIds, jobId]
    onChange({ ...filters, chosenJobIds: next.length > 0 ? next : [jobId] })
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Close filters"
        onClick={onClose}
      />
      <div className="relative max-h-[85dvh] overflow-y-auto rounded-t-card border border-hairline bg-surface px-card-pad pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-text-primary">Dashboard filters</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-pill bg-elevated text-text-muted"
            aria-label="Close"
          >
            <IconX size={18} stroke={1.75} />
          </button>
        </div>

        <section className="mb-5">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-tertiary">Metric</h3>
          <div className="flex flex-wrap gap-2">
            {METRIC_OPTIONS.filter((m) => availableMetrics.includes(m.id)).map((option) => (
              <FilterPill
                key={option.id}
                active={filters.metric === option.id}
                label={getMetricLabel(option.id)}
                onClick={() => setMetric(option.id)}
              />
            ))}
          </div>
        </section>

        <section className="mb-5">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-tertiary">Job scope</h3>
          <div className="flex flex-wrap gap-2">
            {JOB_SCOPE_OPTIONS.map((option) => (
              <FilterPill
                key={option.id}
                active={filters.jobScope === option.id}
                label={option.label}
                onClick={() => setJobScope(option.id)}
              />
            ))}
          </div>
          {filters.jobScope === 'choose' && (
            <ul className="mt-3 flex flex-col gap-2">
              {jobs.map((job, index) => {
                const checked = filters.chosenJobIds.includes(job.id)
                return (
                  <li key={job.id}>
                    <button
                      type="button"
                      onClick={() => toggleChosenJob(job.id)}
                      className={[
                        'flex w-full items-center gap-3 rounded-tile border px-3 py-2.5 text-left text-sm',
                        checked ? 'border-accent bg-glass' : 'border-hairline bg-elevated',
                      ].join(' ')}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: getJobColorDot(job.color_dot, index) }}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate text-text-primary">{job.name}</span>
                      {!job.has_hourly_wage && (
                        <span className="text-[10.5px] text-text-muted">tips only</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-text-tertiary">Income type</h3>
          <div className="flex flex-wrap gap-2">
            {INCOME_TYPE_OPTIONS.filter((o) => availableIncome.includes(o.id)).map((option) => (
              <FilterPill
                key={option.id}
                active={filters.incomeType === option.id}
                label={option.label}
                onClick={() => setIncomeType(option.id)}
              />
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-card bg-accent py-3 text-sm font-medium text-on-accent"
        >
          Done
        </button>
      </div>
    </div>
  )
}
