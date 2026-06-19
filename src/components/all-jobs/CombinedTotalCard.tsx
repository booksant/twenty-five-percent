import { DeltaRow } from './DeltaRow'
import { formatCurrency } from '@/lib/format'

interface CombinedTotalCardProps {
  takeHome: number
  lastPeriodTakeHome: number
}

export function CombinedTotalCard({ takeHome, lastPeriodTakeHome }: CombinedTotalCardProps) {
  return (
    <div className="rounded-card border border-border-emphasis bg-surface p-card-pad">
      <p className="text-sm text-text-muted">Combined · this period</p>
      <p className="mt-1 font-numeric text-[36px] font-semibold leading-none tracking-tight text-text-primary">
        {formatCurrency(takeHome)}
      </p>
      <div className="mt-2">
        <DeltaRow current={takeHome} previous={lastPeriodTakeHome} />
      </div>
    </div>
  )
}
