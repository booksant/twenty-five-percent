import { formatCurrency } from '@/lib/format'
import type { ShiftPatternRank } from '@/lib/shiftEstimator'

interface BestShiftsRankingProps {
  patterns: ShiftPatternRank[]
}

export function BestShiftsRanking({ patterns }: BestShiftsRankingProps) {
  if (patterns.length === 0) return null

  const max = patterns.reduce((peak, item) => Math.max(peak, item.averageEarnings), 0)

  return (
    <div className="mt-3 border-t border-hairline pt-3">
      <h3 className="font-display text-sm font-semibold text-text-primary">Your best shifts</h3>
      <p className="mt-0.5 text-xs text-text-tertiary">Historical averages by day, shift type, and section</p>

      <ul className="mt-3 flex flex-col gap-2.5">
        {patterns.map((pattern) => {
          const width = max > 0 ? (pattern.averageEarnings / max) * 100 : 0
          const shiftNote =
            pattern.shiftCount === 1 ? '1 shift' : `${pattern.shiftCount} shifts`

          return (
            <li key={pattern.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-sm text-text-muted">{pattern.label}</span>
                <span className="shrink-0 font-numeric text-sm font-semibold text-text-primary">
                  {formatCurrency(pattern.averageEarnings)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-pill bg-elevated">
                <div
                  className="h-full rounded-pill bg-accent transition-all"
                  style={{ width: `${width}%` }}
                />
              </div>
              <p className="mt-0.5 text-[10px] text-text-tertiary">{shiftNote}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
