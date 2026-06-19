import { IconChevronRight, IconPlus } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import type { Job } from '@/data/types'
import { getJobColorDot } from '@/lib/jobColors'
import { SettingsSection } from './SettingsSection'

interface JobsSectionProps {
  jobs: Job[]
}

export function JobsSection({ jobs }: JobsSectionProps) {
  return (
    <SettingsSection
      title="Jobs"
      description="Set up wage, sections, shift types, and pay period for each job."
    >
      <div className="flex flex-col gap-2">
        {jobs.map((job, index) => (
          <Link
            key={job.id}
            to={`/settings/job/${job.id}/edit`}
            className="flex items-center gap-3 rounded-card border border-hairline bg-surface p-card-pad transition-colors active:border-accent"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: getJobColorDot(job.color_dot, index) }}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-text-primary">{job.name}</p>
              <p className="text-sm text-text-muted">
                {job.setup_complete ? 'Setup complete' : 'Setup needed'}
                {!job.has_hourly_wage ? ' · tips only' : ''}
              </p>
            </div>
            <IconChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden />
          </Link>
        ))}

        <Link
          to="/settings/job/new"
          className="flex items-center justify-center gap-2 rounded-card border border-dashed border-border-emphasis bg-surface px-4 py-3.5 text-sm font-medium text-accent"
        >
          <IconPlus size={18} stroke={2} aria-hidden />
          Add job
        </Link>
      </div>
    </SettingsSection>
  )
}
