import { DeltaRow } from '@/components/all-jobs/DeltaRow'
import { formatMetricValue, getMetricLabel, type DashboardMetric } from '@/hooks/useDashboard'

interface DashboardHeroProps {
  metric: DashboardMetric
  value: number
  previous: number
  subtitle?: string
}

export function DashboardHero({ metric, value, previous, subtitle }: DashboardHeroProps) {
  return (
    <div className="rounded-card border border-border-emphasis bg-surface p-card-pad">
      <p className="text-sm text-text-muted">{getMetricLabel(metric)}</p>
      {subtitle && <p className="mt-0.5 text-xs text-text-tertiary">{subtitle}</p>}
      <p className="mt-1 font-numeric text-[38px] font-semibold leading-none tracking-tight text-text-primary">
        {formatMetricValue(metric, value)}
      </p>
      <div className="mt-2">
        <DeltaRow current={value} previous={previous} />
      </div>
    </div>
  )
}
