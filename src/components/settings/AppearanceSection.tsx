import type { Theme } from '@/hooks/useTheme'
import { SettingsSection } from './SettingsSection'
import { ToggleRow } from './ToggleRow'

interface AppearanceSectionProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function AppearanceSection({ theme, onChange }: AppearanceSectionProps) {
  return (
    <SettingsSection title="Appearance">
      <ToggleRow
        label="Dark mode"
        description="Light mode colors are still being refined."
        checked={theme === 'dark'}
        onChange={(checked) => onChange(checked ? 'dark' : 'light')}
      />
    </SettingsSection>
  )
}
