import { idbDelete, idbGet, idbGetAll, idbPut } from '@/data/storage/indexedDB'
import type { Job } from '@/data/types'

export const jobRepository = {
  async getAll(): Promise<Job[]> {
    return idbGetAll<Job>('jobs')
  },

  async getById(id: string): Promise<Job | undefined> {
    return idbGet<Job>('jobs', id)
  },

  async save(job: Job): Promise<void> {
    await idbPut('jobs', { ...job, updated_at: new Date().toISOString() })
  },

  async remove(id: string): Promise<void> {
    await idbDelete('jobs', id)
  },
}
