import { IconArrowRight } from '@tabler/icons-react'
import { formatCurrency, formatShortDate } from '@/lib/format'
import {
  formatDayEstimateSummary,
  WEEKDAY_NAMES,
  dayOfWeekFromDate,
  type DayOfWeekEstimate,
} from '@/lib/shiftEstimator'

interface CalendarDayEstimateProps {
  date: string
  estimate: DayOfWeekEstimate | null
  onLogShift: () => void
  onDismiss: () => void
}

export function CalendarDayEstimate({
  date,
  estimate,
  onLogShift,
  onDismiss,
}: CalendarDayEstimateProps) {
  return (
    <section className="rounded-card border border-accent bg-surface p-card-pad">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">
            {formatShortDate(date)}
          </p>
          {estimate ? (
            <>
              <p className="mt-1 font-display text-base font-semibold text-text-primary">
                {estimate.dayName}s averaged{' '}
                <span className="font-numeric">{formatCurrency(estimate.averageEarnings)}</span>
              </p>
              <p className="mt-1 text-sm text-text-muted">{formatDayEstimateSummary(estimate)}</p>
            </>
          ) : (
            <p className="mt-1 text-sm text-text-muted">
              No past {WEEKDAY_NAMES[dayOfWeekFromDate(date)]} shifts in your history yet.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-pill bg-elevated px-2.5 py-1 text-xs text-text-muted"
        >
          Close
        </button>
      </div>

      <button
        type="button"
        onClick={onLogShift}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-card bg-accent py-3 text-sm font-medium text-on-accent"
      >
        Log shift
        <IconArrowRight size={18} stroke={2} aria-hidden />
      </button>
    </section>
  )
}
