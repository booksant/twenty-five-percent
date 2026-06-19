import { IconArrowDownRight, IconArrowUpRight } from '@tabler/icons-react'
import { formatDeltaPercent } from '@/lib/format'

interface DeltaRowProps {
  current: number
  previous: number
}

export function DeltaRow({ current, previous }: DeltaRowProps) {
  const diff = current - previous
  const isPositive = diff > 0
  const isNegative = diff < 0
  const isFlat = diff === 0

  const colorClass = isPositive
    ? 'text-received'
    : isNegative
      ? 'text-over'
      : 'text-text-tertiary'

  const Icon = isNegative ? IconArrowDownRight : IconArrowUpRight

  return (
    <div className="flex items-center gap-1">
      {!isFlat && <Icon size={14} stroke={2} className={colorClass} aria-hidden />}
      <span className={`font-numeric text-sm font-medium ${colorClass}`}>
        {formatDeltaPercent(current, previous)}
      </span>
      <span className="text-sm text-text-tertiary">vs last period</span>
    </div>
  )
}
