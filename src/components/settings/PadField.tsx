import {
  formatMoneyInputDisplay,
  formatPercentInputDisplay,
  formatWageInputDisplay,
} from '@/lib/format'
import type { NumberPadVariant } from '@/components/NumberPad'

interface PadFieldProps {
  id: string
  label: string
  value: string
  active: boolean
  variant?: NumberPadVariant
  onFocus: () => void
}

function formatDisplay(value: string, variant: NumberPadVariant): string {
  if (variant === 'percent') return formatPercentInputDisplay(value)
  if (variant === 'wage') return formatWageInputDisplay(value)
  return formatMoneyInputDisplay(value)
}

export function PadField({ id, label, value, active, variant = 'currency', onFocus }: PadFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="text-sm text-text-muted">{label}</span>
      <input
        id={id}
        readOnly
        inputMode="none"
        value={formatDisplay(value, variant)}
        onFocus={onFocus}
        onClick={onFocus}
        className={[
          'mt-1 w-full rounded-tile border bg-elevated px-3 py-3 font-numeric text-lg font-semibold text-text-primary',
          'cursor-pointer caret-transparent outline-none',
          active ? 'border-accent' : 'border-hairline',
        ].join(' ')}
      />
    </label>
  )
}
