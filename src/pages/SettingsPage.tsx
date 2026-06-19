import { IconChevronRight, IconMoon, IconSun } from '@tabler/icons-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PinSettings } from '@/components/settings/PinSettings'
import { SettingsSection } from '@/components/settings/SettingsSection'
import { jobRepository } from '@/data/repositories'
import { settingsRepository } from '@/data/repositories/settingsRepository'
import { isDevSeedEnabled, resetSeedData } from '@/data/seedDevData'
import type { Job, UserProfile } from '@/data/types'
import { getStoredTheme, setStoredTheme, type Theme } from '@/hooks/useTheme'
import { getJobColorDot } from '@/lib/jobColors'

export function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile>({ display_name: '' })
  const [theme, setTheme] = useState<Theme>('dark')
  const [jobs, setJobs] = useState<Job[]>([])
  const [hasPin, setHasPin] = useState(false)
  const [resetting, setResetting] = useState(false)

  const refresh = useCallback(() => {
    setProfile(settingsRepository.getProfile())
    setTheme(getStoredTheme())
    setHasPin(Boolean(settingsRepository.getSettings().pin_hash))
    void jobRepository.getAll().then(setJobs)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  function saveProfile(displayName: string) {
    const next = { ...profile, display_name: displayName }
    setProfile(next)
    settingsRepository.saveProfile(next)
  }

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setStoredTheme(next)
    setTheme(next)
  }

  async function handleResetSeed() {
    setResetting(true)
    try {
      await resetSeedData()
      window.location.reload()
    } catch {
      setResetting(false)
    }
  }

  return (
    <div className="px-card-pad py-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Settings</h1>

      <SettingsSection title="Profile">
        <label className="block">
          <span className="text-sm text-text-muted">Display name</span>
          <input
            type="text"
            value={profile.display_name}
            onChange={(e) => saveProfile(e.target.value)}
            placeholder="Your name"
            className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-3 text-base text-text-primary"
          />
        </label>
      </SettingsSection>

      <SettingsSection title="Appearance">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-card border border-hairline bg-surface p-card-pad text-left"
        >
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <IconMoon size={20} className="text-accent" aria-hidden />
            ) : (
              <IconSun size={20} className="text-accent" aria-hidden />
            )}
            <div>
              <p className="font-medium text-text-primary">Theme</p>
              <p className="text-sm text-text-muted">{theme === 'dark' ? 'Dark' : 'Light'}</p>
            </div>
          </div>
          <span className="rounded-pill bg-elevated px-3 py-1 text-xs font-medium text-text-muted">
            Tap to switch
          </span>
        </button>
      </SettingsSection>

      <SettingsSection title="Jobs">
        <ul className="flex flex-col gap-2">
          {jobs.map((job, index) => (
            <li key={job.id}>
              <Link
                to={`/settings/job/${job.id}`}
                className="flex items-center gap-3 rounded-card border border-hairline bg-surface p-card-pad"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getJobColorDot(job.color_dot, index) }}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text-primary">{job.name}</p>
                  {!job.has_hourly_wage && (
                    <p className="text-[10.5px] text-text-muted">tips only</p>
                  )}
                </div>
                <IconChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/settings/job/new"
          className="mt-3 flex w-full items-center justify-center rounded-card bg-accent py-3 text-sm font-semibold text-on-accent"
        >
          Add job
        </Link>
      </SettingsSection>

      <SettingsSection title="PIN">
        <PinSettings hasPin={hasPin} onUpdated={refresh} />
      </SettingsSection>

      {isDevSeedEnabled() && (
        <SettingsSection title="Developer">
          <p className="text-sm text-text-muted">
            Replace all IndexedDB data with 3 sample jobs and ~6 weeks of shifts.
          </p>
          <button
            type="button"
            onClick={() => void handleResetSeed()}
            disabled={resetting}
            className="mt-3 rounded-card border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-text-primary disabled:opacity-50"
          >
            {resetting ? 'Resetting…' : 'Reset seed data'}
          </button>
        </SettingsSection>
      )}
    </div>
  )
}
