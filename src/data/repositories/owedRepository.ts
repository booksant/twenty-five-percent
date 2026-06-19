import { idbDelete, idbGet, idbGetAll, idbPut } from '@/data/storage/indexedDB'
import type { OwedMoneyItem } from '@/data/types'

export const owedRepository = {
  async getAll(): Promise<OwedMoneyItem[]> {
    return idbGetAll<OwedMoneyItem>('owed_items')
  },

  async getByJobId(jobId: string): Promise<OwedMoneyItem[]> {
    const all = await idbGetAll<OwedMoneyItem>('owed_items')
    return all.filter((item) => item.job_id === jobId)
  },

  async getOutstandingByJobId(jobId: string): Promise<OwedMoneyItem[]> {
    const items = await this.getByJobId(jobId)
    return items.filter((item) => !item.received)
  },

  async getById(id: string): Promise<OwedMoneyItem | undefined> {
    return idbGet<OwedMoneyItem>('owed_items', id)
  },

  async save(item: OwedMoneyItem): Promise<void> {
    await idbPut('owed_items', item)
  },

  async remove(id: string): Promise<void> {
    await idbDelete('owed_items', id)
  },
}
