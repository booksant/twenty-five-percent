import { IconAdjustmentsHorizontal } from '@tabler/icons-react'

interface DashboardFilterSummaryProps {
  summary: string
  onOpen: () => void
}

export function DashboardFilterSummary({ summary, onOpen }: DashboardFilterSummaryProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-2 rounded-card border border-hairline bg-glass px-3 py-2.5 text-left text-sm text-text-muted transition-colors active:bg-elevated"
    >
      <IconAdjustmentsHorizontal size={16} stroke={1.75} className="shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 truncate">{summary}</span>
    </button>
  )
}
