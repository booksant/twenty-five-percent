import { useCallback, useEffect, useState } from 'react'
import { jobRepository, owedRepository, shiftRepository } from '@/data/repositories'
import type { Job, OwedMoneyItem, ShiftEntry } from '@/data/types'
import {
  computeCombinedPayPeriodTakeHome,
  computeCombinedPreviousPayPeriodTakeHome,
  computeJobPayPeriodStats,
  type JobPeriodStats,
} from '@/lib/shiftStats'
import { computeBestShiftPatterns, type ShiftPatternRank } from '@/lib/shiftEstimator'

export interface JobWithStats {
  job: Job
  currentPeriod: JobPeriodStats
  bestShiftPatterns: ShiftPatternRank[]
  colorIndex: number
}

export interface AllJobsData {
  jobs: JobWithStats[]
  combinedTakeHome: number
  lastPeriodTakeHome: number
  loading: boolean
  refresh: () => Promise<void>
}

export function useAllJobsData(): AllJobsData {
  const [jobs, setJobs] = useState<JobWithStats[]>([])
  const [combinedTakeHome, setCombinedTakeHome] = useState(0)
  const [lastPeriodTakeHome, setLastPeriodTakeHome] = useState(0)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [allJobs, allShifts, allOwed] = await Promise.all([
        jobRepository.getAll(),
        shiftRepository.getAll(),
        owedRepository.getAll(),
      ])

      const shiftsByJob = new Map<string, ShiftEntry[]>()
      for (const shift of allShifts) {
        const list = shiftsByJob.get(shift.job_id) ?? []
        list.push(shift)
        shiftsByJob.set(shift.job_id, list)
      }

      const owedByJob = new Map<string, OwedMoneyItem[]>()
      for (const item of allOwed) {
        const list = owedByJob.get(item.job_id) ?? []
        list.push(item)
        owedByJob.set(item.job_id, list)
      }

      const jobsWithStats: JobWithStats[] = allJobs.map((job, index) => {
        const jobShifts = shiftsByJob.get(job.id) ?? []
        return {
          job,
          colorIndex: index,
          currentPeriod: computeJobPayPeriodStats(job, jobShifts, owedByJob.get(job.id) ?? []),
          bestShiftPatterns: computeBestShiftPatterns(job, jobShifts),
        }
      })

      setJobs(jobsWithStats)
      setCombinedTakeHome(computeCombinedPayPeriodTakeHome(allJobs, shiftsByJob))
      setLastPeriodTakeHome(computeCombinedPreviousPayPeriodTakeHome(allJobs, shiftsByJob))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { jobs, combinedTakeHome, lastPeriodTakeHome, loading, refresh }
}
