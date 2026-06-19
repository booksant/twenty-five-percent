import { useState } from 'react'
import { CombinedTotalCard } from '@/components/all-jobs/CombinedTotalCard'
import { EmptyJobsState } from '@/components/all-jobs/EmptyJobsState'
import { JobCard } from '@/components/all-jobs/JobCard'
import { useAllJobsData } from '@/hooks/useAllJobsData'

export function AllJobsPage() {
  const { jobs, combinedTakeHome, lastPeriodTakeHome, loading } = useAllJobsData()
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  function toggleExpanded(jobId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(jobId)) {
        next.delete(jobId)
      } else {
        next.add(jobId)
      }
      return next
    })
  }

  if (loading) {
    return (
      <div className="px-card-pad py-6">
        <div className="h-8 w-32 animate-pulse rounded bg-elevated" />
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div>
        <header className="flex items-baseline justify-between px-card-pad pt-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">All jobs</h1>
          <span className="font-numeric text-sm text-text-muted">0 jobs</span>
        </header>
        <EmptyJobsState />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-card-pad py-6">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">All jobs</h1>
        <span className="font-numeric text-sm text-text-muted">
          {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
        </span>
      </header>

      <CombinedTotalCard
        takeHome={combinedTakeHome}
        lastPeriodTakeHome={lastPeriodTakeHome}
      />

      <ul className="flex flex-col gap-grid-gap">
        {jobs.map(({ job, currentPeriod, bestShiftPatterns, colorIndex }) => (
          <li key={job.id}>
            <JobCard
              job={job}
              stats={currentPeriod}
              bestShiftPatterns={bestShiftPatterns}
              colorIndex={colorIndex}
              expanded={expandedIds.has(job.id)}
              onToggle={() => toggleExpanded(job.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
