import { useCallback, useEffect, useState } from 'react'
import { owedRepository } from '@/data/repositories'
import type { OwedMoneyItem } from '@/data/types'
import { filterOutstandingPastItems } from '@/lib/owedMoney'

interface UseOwedReconciliationResult {
  items: OwedMoneyItem[]
  loading: boolean
  markReceived: (id: string) => Promise<void>
  updateAmount: (id: string, amount: number) => Promise<void>
  refresh: () => Promise<void>
}

export function useOwedReconciliation(
  jobId: string | undefined,
  entryDate: string,
): UseOwedReconciliationResult {
  const [items, setItems] = useState<OwedMoneyItem[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!jobId) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const all = await owedRepository.getByJobId(jobId)
      setItems(filterOutstandingPastItems(all, entryDate))
    } finally {
      setLoading(false)
    }
  }, [jobId, entryDate])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const markReceived = useCallback(
    async (id: string) => {
      const item = await owedRepository.getById(id)
      if (!item || item.received) return
      await owedRepository.save({
        ...item,
        received: true,
        received_on_date: entryDate,
      })
      await refresh()
    },
    [entryDate, refresh],
  )

  const updateAmount = useCallback(
    async (id: string, amount: number) => {
      const item = await owedRepository.getById(id)
      if (!item || item.received) return
      if (amount <= 0) {
        await owedRepository.remove(id)
      } else {
        await owedRepository.save({ ...item, amount })
      }
      await refresh()
    },
    [refresh],
  )

  return { items, loading, markReceived, updateAmount, refresh }
}
