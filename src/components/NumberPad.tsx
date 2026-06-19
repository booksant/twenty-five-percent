import { IconBackspace } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { appendPadDigit, formatMoneyInputDisplay, formatPercentInputDisplay, formatWageInputDisplay } from '@/lib/format'

export type NumberPadVariant = 'currency' | 'percent' | 'wage'

interface NumberPadProps {
  open: boolean
  fieldLabel: string
  value: string
  isLast: boolean
  variant?: NumberPadVariant
  onChange: (value: string) => void
  onNext: () => void
  onDismiss: () => void
}

function formatPadDisplay(value: string, variant: NumberPadVariant): string {
  if (variant === 'percent') return formatPercentInputDisplay(value)
  if (variant === 'wage') return formatWageInputDisplay(value)
  return formatMoneyInputDisplay(value)
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'] as const

function PadKey({
  label,
  onClick,
  wide,
  ariaLabel,
}: {
  label: ReactNode
  onClick: () => void
  wide?: boolean
  ariaLabel?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={[
        'flex items-center justify-center rounded-full bg-elevated text-xl font-medium text-text-primary',
        'h-[4.25rem] active:bg-accent active:text-on-accent',
        wide ? 'col-span-1' : '',
      ].join(' ')}
    >
      {label}
    </button>
  )
}

export function NumberPad({
  open,
  fieldLabel,
  value,
  isLast,
  variant = 'currency',
  onChange,
  onNext,
  onDismiss,
}: NumberPadProps) {
  if (!open) return null

  function press(key: string) {
    onChange(appendPadDigit(value, key))
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close number pad"
        onClick={onDismiss}
      />
      <div className="relative border-t border-border-emphasis bg-surface px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-4">
        <div className="mb-4 text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">{fieldLabel}</p>
          <p className="mt-1 font-numeric text-[2.5rem] font-semibold leading-none tracking-tight text-text-primary">
            {formatPadDisplay(value, variant)}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {KEYS.map((key) => (
            <PadKey
              key={key}
              label={
                key === 'backspace' ? (
                  <IconBackspace size={22} stroke={1.75} aria-hidden />
                ) : (
                  key
                )
              }
              ariaLabel={key === 'backspace' ? 'Backspace' : key === '.' ? 'Decimal point' : key}
              onClick={() => press(key)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onNext}
          className="mt-3 w-full rounded-card bg-accent py-3.5 text-base font-semibold text-on-accent"
        >
          {isLast ? 'Done' : 'Next field'}
        </button>
      </div>
    </div>
  )
}
