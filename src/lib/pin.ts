const PIN_SESSION_KEY = 'tfp-pin-unlocked'

async function digestPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(pin)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export async function hashPin(pin: string): Promise<string> {
  return digestPin(pin.trim())
}

export async function verifyPin(pin: string, storedHash: string): Promise<boolean> {
  const next = await digestPin(pin)
  return next === storedHash
}

export function isPinSessionUnlocked(): boolean {
  return sessionStorage.getItem(PIN_SESSION_KEY) === '1'
}

export function markPinSessionUnlocked(): void {
  sessionStorage.setItem(PIN_SESSION_KEY, '1')
}

export function clearPinSession(): void {
  sessionStorage.removeItem(PIN_SESSION_KEY)
}

export function isValidPinLength(pin: string): boolean {
  const trimmed = pin.trim()
  return trimmed.length >= 4 && trimmed.length <= 8 && /^\d+$/.test(trimmed)
}
