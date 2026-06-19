import type { RankedBarItem } from '@/hooks/useDashboard'
import { formatMetricValue, type DashboardMetric } from '@/hooks/useDashboard'

interface RankedBarsProps {
  title: string
  items: RankedBarItem[]
  metric: DashboardMetric
  emptyLabel?: string
}

export function RankedBars({ title, items, metric, emptyLabel = 'No data yet' }: RankedBarsProps) {
  const max = items.reduce((m, item) => Math.max(m, item.value), 0)

  return (
    <section className="rounded-card border border-hairline bg-surface p-card-pad">
      <h2 className="font-display text-base font-semibold text-text-primary">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {items.map((item) => {
            const width = max > 0 ? (item.value / max) * 100 : 0
            return (
              <li key={item.id}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm text-text-muted">{item.label}</span>
                  <span className="shrink-0 font-numeric text-sm font-semibold text-text-primary">
                    {formatMetricValue(metric, item.value)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-pill bg-elevated">
                  <div
                    className="h-full rounded-pill bg-accent transition-all"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
