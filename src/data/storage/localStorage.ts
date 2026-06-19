const PREFIX = 'tfp:'

export function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`)
    if (raw === null) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function lsSet<T>(key: string, value: T): void {
  localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value))
}

export function lsRemove(key: string): void {
  localStorage.removeItem(`${PREFIX}${key}`)
}

export function lsKeys(): string[] {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith(PREFIX)) {
      keys.push(key.slice(PREFIX.length))
    }
  }
  return keys
}
