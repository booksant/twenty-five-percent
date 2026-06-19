import { useEffect, useState, type ReactNode } from 'react'
import { settingsRepository } from '@/data/repositories/settingsRepository'
import {
  isPinSessionUnlocked,
  isValidPinLength,
  markPinSessionUnlocked,
  verifyPin,
} from '@/lib/pin'

interface PinGateProps {
  children: ReactNode
}

export function PinGate({ children }: PinGateProps) {
  const pinHash = settingsRepository.getSettings().pin_hash
  const [unlocked, setUnlocked] = useState(() => !pinHash || isPinSessionUnlocked())
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!pinHash) {
      setUnlocked(true)
    }
  }, [pinHash])

  async function handleSubmit() {
    if (!pinHash || !isValidPinLength(pin)) return
    setChecking(true)
    setError(null)
    const ok = await verifyPin(pin, pinHash)
    setChecking(false)
    if (ok) {
      markPinSessionUnlocked()
      setUnlocked(true)
      setPin('')
      return
    }
    setError('Incorrect PIN')
    setPin('')
  }

  function pressDigit(digit: string) {
    if (checking) return
    setPin((current) => `${current}${digit}`.slice(0, 8))
    setError(null)
  }

  if (!pinHash || unlocked) {
    return children
  }

  return (
    <div className="flex min-h-dvh flex-col bg-base px-card-pad py-10">
      <div className="mx-auto w-full max-w-sm flex-1">
        <h1 className="text-center font-display text-2xl font-semibold text-text-primary">Enter PIN</h1>
        <p className="mt-2 text-center text-sm text-text-muted">Unlock Twenty-Five Percent</p>

        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <span
              key={index}
              className={[
                'h-2.5 w-2.5 rounded-full',
                index < pin.length ? 'bg-accent' : 'bg-elevated',
              ].join(' ')}
            />
          ))}
        </div>

        {error && <p className="mt-4 text-center text-sm text-over">{error}</p>}

        <div className="mt-10 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'].map((key) => {
            if (key === '') {
              return <span key="spacer" />
            }
            return (
              <button
                key={key}
                type="button"
                disabled={checking}
                onClick={() => {
                  if (key === 'back') {
                    setPin((current) => current.slice(0, -1))
                    setError(null)
                    return
                  }
                  pressDigit(key)
                }}
                className="flex h-[4.25rem] items-center justify-center rounded-full bg-elevated text-xl font-medium text-text-primary active:bg-accent active:text-on-accent disabled:opacity-50"
              >
                {key === 'back' ? '⌫' : key}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={checking || !isValidPinLength(pin)}
          className="mt-6 w-full rounded-card bg-accent py-3.5 text-base font-semibold text-on-accent disabled:opacity-50"
        >
          {checking ? 'Checking…' : 'Unlock'}
        </button>
      </div>
    </div>
  )
}
