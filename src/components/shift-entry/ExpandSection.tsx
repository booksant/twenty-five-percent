import { IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import type { ReactNode } from 'react'

interface ExpandSectionProps {
  title: string
  expanded: boolean
  onToggle: () => void
  children: ReactNode
  hidden?: boolean
}

export function ExpandSection({ title, expanded, onToggle, children, hidden }: ExpandSectionProps) {
  if (hidden) return null

  return (
    <div
      className={[
        'rounded-card border bg-surface transition-colors',
        expanded ? 'border-accent' : 'border-hairline',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-card-pad text-left"
        aria-expanded={expanded}
      >
        <span className="font-medium text-text-primary">{title}</span>
        {expanded ? (
          <IconChevronUp size={18} className="text-text-muted" aria-hidden />
        ) : (
          <IconChevronDown size={18} className="text-text-muted" aria-hidden />
        )}
      </button>
      {expanded && <div className="border-t border-hairline px-card-pad pb-card-pad pt-3">{children}</div>}
    </div>
  )
}
