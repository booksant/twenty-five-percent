import { formatMoneyInputDisplay } from '@/lib/format'

interface PadNumberFieldProps {
  id: string
  label: string
  value: string
  active: boolean
  onFocus: () => void
  display?: (value: string) => string
}

export function PadNumberField({
  id,
  label,
  value,
  active,
  onFocus,
  display = formatMoneyInputDisplay,
}: PadNumberFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="text-sm text-text-muted">{label}</span>
      <input
        id={id}
        readOnly
        inputMode="none"
        value={display(value)}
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
