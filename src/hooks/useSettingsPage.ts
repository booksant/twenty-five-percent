import { useCallback, useEffect, useState } from 'react'
import { jobRepository } from '@/data/repositories'
import { settingsRepository } from '@/data/repositories/settingsRepository'
import type { Job, UserProfile } from '@/data/types'
import { getStoredTheme, setStoredTheme, type Theme } from '@/hooks/useTheme'

export function useSettingsPage() {
  const [profile, setProfile] = useState<UserProfile>(() => settingsRepository.getProfile())
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme())
  const [jobs, setJobs] = useState<Job[]>([])
  const [pinEnabled, setPinEnabled] = useState(() => Boolean(settingsRepository.getSettings().pin_hash))
  const [loading, setLoading] = useState(true)

  const reloadJobs = useCallback(async () => {
    const next = await jobRepository.getAll()
    next.sort((a, b) => a.name.localeCompare(b.name))
    setJobs(next)
  }, [])

  useEffect(() => {
    void reloadJobs().finally(() => setLoading(false))
  }, [reloadJobs])

  function saveProfile(next: UserProfile) {
    settingsRepository.saveProfile(next)
    setProfile(next)
  }

  function updateTheme(next: Theme) {
    setStoredTheme(next)
    const settings = settingsRepository.getSettings()
    settingsRepository.saveSettings({ ...settings, theme: next })
    setTheme(next)
  }

  function setPinHash(hash: string | undefined) {
    const settings = settingsRepository.getSettings()
    settingsRepository.saveSettings({ ...settings, pin_hash: hash })
    setPinEnabled(Boolean(hash))
  }

  return {
    profile,
    theme,
    jobs,
    pinEnabled,
    loading,
    saveProfile,
    updateTheme,
    setPinHash,
    reloadJobs,
  }
}
