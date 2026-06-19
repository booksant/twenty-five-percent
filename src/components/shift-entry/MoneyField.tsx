import { formatMoneyInputDisplay } from '@/lib/format'

interface MoneyFieldProps {
  id: string
  label: string
  value: string
  active: boolean
  onFocus: () => void
}

export function MoneyField({ id, label, value, active, onFocus }: MoneyFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="text-sm text-text-muted">{label}</span>
      <input
        id={id}
        readOnly
        inputMode="none"
        value={formatMoneyInputDisplay(value)}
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
