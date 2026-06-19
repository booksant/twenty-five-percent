import { idbDelete, idbGet, idbGetAll, idbPut } from '@/data/storage/indexedDB'
import type { ShiftEntry } from '@/data/types'

export const shiftRepository = {
  async getAll(): Promise<ShiftEntry[]> {
    return idbGetAll<ShiftEntry>('shifts')
  },

  async getByJobId(jobId: string): Promise<ShiftEntry[]> {
    const all = await idbGetAll<ShiftEntry>('shifts')
    return all.filter((s) => s.job_id === jobId)
  },

  async getById(id: string): Promise<ShiftEntry | undefined> {
    return idbGet<ShiftEntry>('shifts', id)
  },

  async save(shift: ShiftEntry): Promise<void> {
    await idbPut('shifts', { ...shift, updated_at: new Date().toISOString() })
  },

  async remove(id: string): Promise<void> {
    await idbDelete('shifts', id)
  },
}
