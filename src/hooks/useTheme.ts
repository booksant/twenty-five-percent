import { settingsRepository } from '@/data/repositories/settingsRepository'

const THEME_KEY = 'tfp-theme'

export type Theme = 'dark' | 'light'

export function getStoredTheme(): Theme {
  const fromSettings = settingsRepository.getSettings().theme
  if (fromSettings === 'light' || fromSettings === 'dark') return fromSettings
  const stored = localStorage.getItem(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return 'dark'
}

export function setStoredTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme)
  const settings = settingsRepository.getSettings()
  settingsRepository.saveSettings({ ...settings, theme })
  applyTheme(theme)
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export function initTheme(): void {
  applyTheme(getStoredTheme())
}

export function toggleTheme(): Theme {
  const next = getStoredTheme() === 'dark' ? 'light' : 'dark'
  setStoredTheme(next)
  return next
}
