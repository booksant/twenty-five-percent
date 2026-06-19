import { IconBriefcase } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'

export function EmptyJobsState() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-card bg-elevated">
        <IconBriefcase size={28} className="text-text-muted" stroke={1.5} aria-hidden />
      </div>
      <h2 className="font-display text-xl font-semibold text-text-primary">No jobs yet</h2>
      <p className="mt-2 max-w-xs text-sm text-text-muted">
        Add your first job to start logging shifts and tracking tips.
      </p>
      <button
        type="button"
        onClick={() => navigate('/settings/job/new')}
        className="mt-6 rounded-card bg-accent px-6 py-3 text-sm font-medium text-on-accent"
      >
        Add job
      </button>
    </div>
  )
}
