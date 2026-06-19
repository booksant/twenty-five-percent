import { IconCheck } from '@tabler/icons-react'
import { ExpandSection } from '@/components/shift-entry/ExpandSection'
import type { OwedMoneyItem } from '@/data/types'
import { formatCurrency, formatShortDate } from '@/lib/format'

interface OwedReconciliationSectionProps {
  items: OwedMoneyItem[]
  expanded: boolean
  onToggle: () => void
  onMarkReceived: (id: string) => void
  onEditTotal: (id: string) => void
}

function OwedItemRow({
  item,
  onMarkReceived,
  onEditTotal,
}: {
  item: OwedMoneyItem
  onMarkReceived: (id: string) => void
  onEditTotal: (id: string) => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-tile border border-hairline bg-elevated px-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-text-muted">From {formatShortDate(item.original_date_owed)}</p>
        <p className="font-numeric text-lg font-semibold text-owed">{formatCurrency(item.amount)}</p>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1">
        <button
          type="button"
          onClick={() => onEditTotal(item.id)}
          className="rounded-pill bg-glass px-3 py-1.5 text-xs font-medium text-text-muted"
        >
          Edit total
        </button>

        <label className="flex cursor-pointer items-center gap-1.5">
          <span className="text-[10px] font-medium text-text-tertiary">Received</span>
          <button
            type="button"
            role="checkbox"
            aria-checked={false}
            aria-label={`Mark ${formatCurrency(item.amount)} from ${formatShortDate(item.original_date_owed)} as received`}
            onClick={() => onMarkReceived(item.id)}
            className="flex h-8 w-8 items-center justify-center rounded-tile border border-hairline bg-surface text-text-muted transition-colors hover:border-received hover:text-received"
          >
            <IconCheck size={16} stroke={2} aria-hidden />
          </button>
        </label>
      </div>
    </div>
  )
}

export function OwedReconciliationSection({
  items,
  expanded,
  onToggle,
  onMarkReceived,
  onEditTotal,
}: OwedReconciliationSectionProps) {
  if (items.length === 0) return null

  const total = items.reduce((sum, item) => sum + item.amount, 0)

  return (
    <ExpandSection title="Outstanding tips owed" expanded={expanded} onToggle={onToggle}>
      <p className="mb-3 text-xs text-text-tertiary">
        Tips still owed from past shifts. Check received when you get paid today.
      </p>

      <div className="mb-3 rounded-tile bg-glass px-3 py-2.5">
        <p className="text-xs text-text-muted">Total outstanding</p>
        <p className="font-numeric text-lg font-semibold text-owed">{formatCurrency(total)}</p>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <OwedItemRow
            key={item.id}
            item={item}
            onMarkReceived={onMarkReceived}
            onEditTotal={onEditTotal}
          />
        ))}
      </div>
    </ExpandSection>
  )
}
