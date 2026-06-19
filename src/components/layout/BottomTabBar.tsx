import { NavLink } from 'react-router-dom'
import {
  IconBriefcase,
  IconCalendar,
  IconChartBar,
  IconSettings,
} from '@tabler/icons-react'

const tabs = [
  { to: '/jobs', label: 'All Jobs', icon: IconBriefcase },
  { to: '/dashboard', label: 'Dashboard', icon: IconChartBar },
  { to: '/calendar', label: 'Calendar', icon: IconCalendar },
  { to: '/settings', label: 'Settings', icon: IconSettings },
] as const

export function BottomTabBar() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-surface pb-[env(safe-area-inset-bottom)]"
      aria-label="Main navigation"
    >
      <ul className="mx-auto flex max-w-lg items-stretch">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-0.5 px-1 py-2.5 text-[10px] font-medium transition-colors',
                  isActive
                    ? 'text-accent'
                    : 'text-text-muted hover:text-text-primary',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    stroke={1.75}
                    className={isActive ? 'text-accent' : 'text-text-muted'}
                    aria-hidden
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
