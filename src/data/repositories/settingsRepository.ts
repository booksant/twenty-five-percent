import { lsGet, lsSet } from '@/data/storage/localStorage'
import { idbGetMeta, idbSetMeta } from '@/data/storage/indexedDB'
import type { AppSettings, UserProfile } from '@/data/types'

const PROFILE_KEY = 'profile'
const SETTINGS_KEY = 'settings'

const defaultProfile: UserProfile = {
  display_name: '',
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  selected_job_id: null,
}

export const settingsRepository = {
  getProfile(): UserProfile {
    return lsGet<UserProfile>(PROFILE_KEY) ?? defaultProfile
  },

  saveProfile(profile: UserProfile): void {
    lsSet(PROFILE_KEY, profile)
  },

  getSettings(): AppSettings {
    return lsGet<AppSettings>(SETTINGS_KEY) ?? defaultSettings
  },

  saveSettings(settings: AppSettings): void {
    lsSet(SETTINGS_KEY, settings)
  },

  async getSelectedJobId(): Promise<string | null> {
    const fromMeta = await idbGetMeta<string | null>('selected_job_id')
    if (fromMeta !== undefined) return fromMeta
    return this.getSettings().selected_job_id
  },

  async setSelectedJobId(jobId: string | null): Promise<void> {
    const settings = this.getSettings()
    this.saveSettings({ ...settings, selected_job_id: jobId })
    await idbSetMeta('selected_job_id', jobId)
  },
}
