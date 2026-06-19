import { useState } from 'react'
import { hashPin, isValidPinLength } from '@/lib/pin'
import { SettingsSection } from './SettingsSection'
import { ToggleRow } from './ToggleRow'

interface PinSectionProps {
  enabled: boolean
  onChange: (hash: string | undefined) => void
}

export function PinSection({ enabled, onChange }: PinSectionProps) {
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSavePin() {
    setError(null)
    if (!isValidPinLength(pin)) {
      setError('Use 4–8 digits.')
      return
    }
    if (pin !== confirm) {
      setError('PINs do not match.')
      return
    }
    setSaving(true)
    try {
      const nextHash = await hashPin(pin)
      onChange(nextHash)
      setPin('')
      setConfirm('')
    } finally {
      setSaving(false)
    }
  }

  function handleDisable() {
    onChange(undefined)
    setPin('')
    setConfirm('')
    setError(null)
  }

  return (
    <SettingsSection
      title="App lock"
      description="Optional PIN to open the app. Stored on this device only."
    >
      <div className="flex flex-col gap-3">
        <ToggleRow
          label="Require PIN"
          checked={enabled}
          onChange={(checked) => {
            if (!checked) handleDisable()
          }}
        />

        {!enabled && (
          <div className="rounded-card border border-hairline bg-surface p-card-pad">
            <label className="block">
              <span className="text-sm text-text-muted">New PIN</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={pin}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="4–8 digits"
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-2.5 font-numeric text-sm text-text-primary outline-none focus:border-accent"
              />
            </label>
            <label className="mt-3 block">
              <span className="text-sm text-text-muted">Confirm PIN</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="Re-enter PIN"
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-2.5 font-numeric text-sm text-text-primary outline-none focus:border-accent"
              />
            </label>
            {error && <p className="mt-2 text-sm text-over">{error}</p>}
            <button
              type="button"
              onClick={() => void handleSavePin()}
              disabled={saving}
              className="mt-4 w-full rounded-card bg-accent py-3 text-sm font-semibold text-on-accent disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Set PIN'}
            </button>
          </div>
        )}

        {enabled && (
          <button
            type="button"
            onClick={handleDisable}
            className="rounded-card border border-hairline bg-surface px-4 py-3 text-sm font-medium text-over"
          >
            Remove PIN
          </button>
        )}
      </div>
    </SettingsSection>
  )
}
