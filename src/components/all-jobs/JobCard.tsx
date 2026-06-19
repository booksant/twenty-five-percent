import { IconArrowRight, IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'
import { BestShiftsRanking } from '@/components/all-jobs/BestShiftsRanking'
import { settingsRepository } from '@/data/repositories'
import type { JobPeriodStats } from '@/lib/shiftStats'
import type { ShiftPatternRank } from '@/lib/shiftEstimator'
import type { Job } from '@/data/types'
import { formatCurrency, formatHours, formatRate } from '@/lib/format'
import { getJobColorDot } from '@/lib/jobColors'
import { StatTile } from './StatTile'

interface JobCardProps {
  job: Job
  stats: JobPeriodStats
  bestShiftPatterns: ShiftPatternRank[]
  colorIndex: number
  expanded: boolean
  onToggle: () => void
}

export function JobCard({ job, stats, bestShiftPatterns, colorIndex, expanded, onToggle }: JobCardProps) {
  const navigate = useNavigate()
  const dotColor = getJobColorDot(job.color_dot, colorIndex)

  async function handleEnterJob() {
    await settingsRepository.setSelectedJobId(job.id)
    navigate('/dashboard')
  }

  return (
    <div
      className={[
        'rounded-card border bg-surface transition-colors',
        expanded ? 'border-accent' : 'border-hairline',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-card-pad text-left"
        aria-expanded={expanded}
      >
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-medium text-text-primary">{job.name}</span>
            {!job.has_hourly_wage && (
              <span className="rounded-pill bg-elevated px-2 py-0.5 text-[10.5px] text-text-muted">
                tips only
              </span>
            )}
          </div>
        </div>
        <span className="shrink-0 font-numeric text-base font-semibold text-text-primary">
          {formatCurrency(stats.takeHome)}
        </span>
        {expanded ? (
          <IconChevronUp size={18} className="shrink-0 text-text-muted" aria-hidden />
        ) : (
          <IconChevronDown size={18} className="shrink-0 text-text-muted" aria-hidden />
        )}
      </button>

      {expanded && (
        <div className="border-t border-hairline px-card-pad pb-card-pad pt-3">
          <div className="grid grid-cols-2 gap-grid-gap">
            <StatTile label="Tips" value={formatCurrency(stats.tips)} />
            <StatTile label="Hours" value={formatHours(stats.hours)} />
            <StatTile
              label="$/hr with tips"
              value={stats.hours > 0 ? formatRate(stats.dollarsPerHourWithTips) : '—'}
            />
            <StatTile
              label="Owed"
              value={formatCurrency(stats.owed)}
              valueClassName={stats.owed > 0 ? 'text-owed' : 'text-text-primary'}
            />
          </div>
          <BestShiftsRanking patterns={bestShiftPatterns} />
          <button
            type="button"
            onClick={() => void handleEnterJob()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-card bg-accent py-3 text-sm font-medium text-on-accent"
          >
            Enter job
            <IconArrowRight size={18} stroke={2} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
