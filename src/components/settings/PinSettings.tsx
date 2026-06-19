import { useState } from 'react'
import { settingsRepository } from '@/data/repositories/settingsRepository'
import { hashPin, verifyPin } from '@/lib/pin'

type PinMode = 'idle' | 'set' | 'change' | 'remove'

interface PinSettingsProps {
  hasPin: boolean
  onUpdated: () => void
}

export function PinSettings({ hasPin, onUpdated }: PinSettingsProps) {
  const [mode, setMode] = useState<PinMode>('idle')
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function reset() {
    setMode('idle')
    setCurrentPin('')
    setNewPin('')
    setConfirmPin('')
    setError(null)
  }

  async function savePinHash(pin: string) {
    const pinHash = await hashPin(pin)
    const settings = settingsRepository.getSettings()
    settingsRepository.saveSettings({ ...settings, pin_hash: pinHash })
    onUpdated()
    reset()
  }

  async function handleSetPin() {
    if (newPin.length < 4) {
      setError('PIN must be at least 4 digits.')
      return
    }
    if (newPin !== confirmPin) {
      setError('PINs do not match.')
      return
    }
    setSaving(true)
    try {
      await savePinHash(newPin)
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePin() {
    const settings = settingsRepository.getSettings()
    if (!settings.pin_hash) return
    const valid = await verifyPin(currentPin, settings.pin_hash)
    if (!valid) {
      setError('Current PIN is incorrect.')
      return
    }
    if (newPin.length < 4) {
      setError('New PIN must be at least 4 digits.')
      return
    }
    if (newPin !== confirmPin) {
      setError('New PINs do not match.')
      return
    }
    setSaving(true)
    try {
      await savePinHash(newPin)
    } finally {
      setSaving(false)
    }
  }

  async function handleRemovePin() {
    const settings = settingsRepository.getSettings()
    if (!settings.pin_hash) return
    const valid = await verifyPin(currentPin, settings.pin_hash)
    if (!valid) {
      setError('PIN is incorrect.')
      return
    }
    settingsRepository.saveSettings({ ...settings, pin_hash: undefined })
    onUpdated()
    reset()
  }

  if (mode === 'idle') {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-text-muted">
          {hasPin
            ? 'A local PIN is set. It is never sent to a server.'
            : 'Optional local PIN to open the app. Never validated against a server.'}
        </p>
        {!hasPin ? (
          <button
            type="button"
            onClick={() => setMode('set')}
            className="rounded-card border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary"
          >
            Set PIN
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('change')}
              className="flex-1 rounded-card border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary"
            >
              Change PIN
            </button>
            <button
              type="button"
              onClick={() => setMode('remove')}
              className="flex-1 rounded-card border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-over"
            >
              Remove PIN
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-card border border-hairline bg-surface p-card-pad">
      <h3 className="font-medium text-text-primary">
        {mode === 'set' && 'Set PIN'}
        {mode === 'change' && 'Change PIN'}
        {mode === 'remove' && 'Remove PIN'}
      </h3>

      {error && <p className="mt-2 text-sm text-over">{error}</p>}

      <div className="mt-3 flex flex-col gap-3">
        {(mode === 'change' || mode === 'remove') && (
          <label className="block">
            <span className="text-sm text-text-muted">Current PIN</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
              className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
            />
          </label>
        )}
        {mode !== 'remove' && (
          <>
            <label className="block">
              <span className="text-sm text-text-muted">{mode === 'set' ? 'PIN' : 'New PIN'}</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
              />
            </label>
            <label className="block">
              <span className="text-sm text-text-muted">Confirm PIN</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 font-numeric text-base text-text-primary"
              />
            </label>
          </>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="flex-1 rounded-card border border-hairline bg-elevated py-3 text-sm font-medium text-text-primary"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            if (mode === 'set') void handleSetPin()
            else if (mode === 'change') void handleChangePin()
            else void handleRemovePin()
          }}
          className="flex-1 rounded-card bg-accent py-3 text-sm font-semibold text-on-accent disabled:opacity-50"
        >
          {saving ? 'Saving…' : mode === 'remove' ? 'Remove' : 'Save'}
        </button>
      </div>
    </div>
  )
}
