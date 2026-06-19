import { StatTile } from '@/components/all-jobs/StatTile'
import { formatWeekStatValues, type CalendarWeekSummary } from '@/hooks/useCalendar'

interface CalendarWeekStatsProps {
  stats: CalendarWeekSummary
}

export function CalendarWeekStats({ stats }: CalendarWeekStatsProps) {
  const values = formatWeekStatValues(stats)

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-text-primary">Week summary</h2>
        <span className="font-numeric text-xs text-text-muted">Sun – Sat · {stats.weekLabel}</span>
      </div>
      <div className="grid grid-cols-2 gap-grid-gap">
        <StatTile label="Tips" value={values.tips} />
        <StatTile label="Hours" value={values.hours} />
        <StatTile label="$/hr" value={values.rate} />
        <StatTile
          label="Tip gap"
          value={values.tipGap}
          valueClassName={stats.tipGap > 0 ? 'text-owed' : 'text-text-primary'}
        />
      </div>
    </section>
  )
}
