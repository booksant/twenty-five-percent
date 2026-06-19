import type { TrendPoint } from '@/hooks/useDashboard'
import { formatMetricValue, type DashboardMetric } from '@/hooks/useDashboard'

interface EarningsTrendChartProps {
  title: string
  points: TrendPoint[]
  metric: DashboardMetric
}

export function EarningsTrendChart({ title, points, metric }: EarningsTrendChartProps) {
  const max = points.reduce((m, p) => Math.max(m, p.value), 0)
  const chartHeight = 96
  const barWidth = points.length > 0 ? Math.min(28, Math.floor(240 / points.length)) : 28
  const gap = 6
  const width = points.length * (barWidth + gap)

  return (
    <section className="rounded-card border border-hairline bg-surface p-card-pad">
      <h2 className="font-display text-base font-semibold text-text-primary">{title}</h2>
      {points.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">No trend data yet</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <svg
            width={Math.max(width, 240)}
            height={chartHeight + 24}
            role="img"
            aria-label={`${title} chart`}
          >
            {points.map((point, index) => {
              const barHeight = max > 0 ? (point.value / max) * chartHeight : 0
              const x = index * (barWidth + gap)
              const y = chartHeight - barHeight
              return (
                <g key={`${point.label}-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={4}
                    fill="#9b6dff"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 16}
                    textAnchor="middle"
                    fill="#6f6886"
                    fontSize={10}
                  >
                    {point.label}
                  </text>
                </g>
              )
            })}
          </svg>
          <p className="mt-1 font-numeric text-xs text-text-tertiary">
            Peak: {formatMetricValue(metric, max)}
          </p>
        </div>
      )}
    </section>
  )
}
