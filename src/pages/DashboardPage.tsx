import { useState } from 'react'
import { DashboardFilterSheet } from '@/components/dashboard/DashboardFilterSheet'
import { DashboardFilterSummary } from '@/components/dashboard/DashboardFilterSummary'
import { DashboardHero } from '@/components/dashboard/DashboardHero'
import { EarningsTrendChart } from '@/components/dashboard/EarningsTrendChart'
import { PeriodStatTiles } from '@/components/dashboard/PeriodStatTiles'
import { RankedBars } from '@/components/dashboard/RankedBars'
import { useDashboard } from '@/hooks/useDashboard'

export function DashboardPage() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const { loading, jobs, scopedJobs, filters, setFilters, resolved, filterSummary } = useDashboard()

  if (loading) {
    return (
      <div className="px-card-pad py-6">
        <div className="h-8 w-40 animate-pulse rounded bg-elevated" />
        <div className="mt-4 h-28 animate-pulse rounded-card bg-elevated" />
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="px-card-pad py-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Dashboard</h1>
        <p className="mt-4 text-sm text-text-muted">Add a job to see analytics here.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-card-pad py-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Dashboard</h1>
      </header>

      <DashboardFilterSummary summary={filterSummary} onOpen={() => setSheetOpen(true)} />

      {resolved && (
        <>
          <DashboardHero
            metric={filters.metric}
            value={resolved.heroValue}
            previous={resolved.heroPrevious}
            subtitle={resolved.heroSubtitle}
          />

          <RankedBars
            title="Top 5 weeks"
            items={resolved.topWeeks}
            metric={filters.metric}
          />

          <EarningsTrendChart
            title="Earnings trend"
            points={resolved.trend}
            metric={filters.metric}
          />

          <RankedBars
            title="Section performance"
            items={resolved.sections}
            metric={filters.metric}
            emptyLabel="No shifts this period"
          />

          <PeriodStatTiles tiles={resolved.statTiles} />
        </>
      )}

      <DashboardFilterSheet
        open={sheetOpen}
        filters={filters}
        jobs={jobs}
        scopedJobs={scopedJobs}
        onClose={() => setSheetOpen(false)}
        onChange={setFilters}
      />
    </div>
  )
}
