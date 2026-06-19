interface SettingsSectionProps {
  title: string
  description?: string
  children: React.ReactNode
}

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section>
      <h2 className="font-display text-lg font-semibold tracking-tight text-text-primary">{title}</h2>
      {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}
