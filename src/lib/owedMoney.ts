import { owedRepository } from '@/data/repositories'
import type { OwedMoneyItem, ShiftEntry } from '@/data/types'

export function filterOutstandingPastItems(
  items: OwedMoneyItem[],
  entryDate: string,
): OwedMoneyItem[] {
  return items
    .filter((item) => !item.received && item.original_date_owed < entryDate)
    .sort((a, b) => a.original_date_owed.localeCompare(b.original_date_owed))
}

export async function syncOwedItemFromShift(shift: ShiftEntry): Promise<void> {
  const items = await owedRepository.getByJobId(shift.job_id)
  const existing = items.find((item) => item.original_date_owed === shift.date)

  if (shift.tips_owed_to_me > 0) {
    if (existing?.received) return

    const item: OwedMoneyItem = existing ?? {
      id: crypto.randomUUID(),
      job_id: shift.job_id,
      original_date_owed: shift.date,
      amount: shift.tips_owed_to_me,
      received: false,
    }
    item.amount = shift.tips_owed_to_me
    await owedRepository.save(item)
    return
  }

  if (existing && !existing.received) {
    await owedRepository.remove(existing.id)
  }
}
