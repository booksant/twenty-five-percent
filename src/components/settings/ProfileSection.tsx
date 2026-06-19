import type { UserProfile } from '@/data/types'
import { SettingsSection } from './SettingsSection'

interface ProfileSectionProps {
  profile: UserProfile
  onChange: (profile: UserProfile) => void
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

export function ProfileSection({ profile, onChange }: ProfileSectionProps) {
  const initials = profile.initials?.trim() || deriveInitials(profile.display_name) || '?'

  return (
    <SettingsSection title="Profile" description="Your name shows across the app.">
      <div className="rounded-card border border-hairline bg-surface p-card-pad">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-deep font-display text-lg font-semibold text-accent-bright">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <label className="block">
              <span className="text-sm text-text-muted">Display name</span>
              <input
                type="text"
                value={profile.display_name}
                onChange={(event) =>
                  onChange({
                    ...profile,
                    display_name: event.target.value,
                    initials: deriveInitials(event.target.value) || profile.initials,
                  })
                }
                placeholder="Your name"
                className="mt-1 w-full rounded-tile border border-hairline bg-elevated px-3 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
              />
            </label>
          </div>
        </div>
      </div>
    </SettingsSection>
  )
}
