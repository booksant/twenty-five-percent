import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDayEstimate } from '@/components/calendar/CalendarDayEstimate'
import { CalendarMonthGrid } from '@/components/calendar/CalendarMonthGrid'
import { CalendarWeekStats } from '@/components/calendar/CalendarWeekStats'
import { useCalendar } from '@/hooks/useCalendar'
import { formatMonthYear } from '@/lib/format'

export function CalendarPage() {
  const navigate = useNavigate()
  const [pendingEntryDate, setPendingEntryDate] = useState<string | null>(null)

  const {
    loading,
    job,
    jobs,
    viewMonth,
    selectedDate,
    today,
    weeks,
    weekStats,
    getDayInfo,
    getDayEstimate,
    setSelectedDate,
    goToPreviousMonth,
    goToNextMonth,
  } = useCalendar()

  if (loading) {
    return (
      <div className="px-card-pad py-6">
        <div className="h-8 w-40 animate-pulse rounded bg-elevated" />
        <div className="mt-4 h-64 animate-pulse rounded-card bg-elevated" />
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="px-card-pad py-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Calendar</h1>
        <p className="mt-4 text-sm text-text-muted">Add a job to start logging shifts on the calendar.</p>
        <Link to="/settings" className="mt-4 inline-block text-sm text-accent">
          Go to settings
        </Link>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="px-card-pad py-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Calendar</h1>
        <p className="mt-4 text-sm text-text-muted">Select a job from All Jobs to view its calendar.</p>
        <Link to="/jobs" className="mt-4 inline-block text-sm text-accent">
          View jobs
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-card-pad py-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary">Calendar</h1>
        <p className="mt-1 text-sm text-text-muted">{job.name}</p>
      </header>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goToPreviousMonth}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-elevated text-text-muted"
          aria-label="Previous month"
        >
          <IconChevronLeft size={20} stroke={1.75} />
        </button>
        <h2 className="min-w-0 flex-1 text-center font-display text-lg font-semibold text-text-primary">
          {formatMonthYear(viewMonth)}
        </h2>
        <button
          type="button"
          onClick={goToNextMonth}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-elevated text-text-muted"
          aria-label="Next month"
        >
          <IconChevronRight size={20} stroke={1.75} />
        </button>
      </div>

      <CalendarMonthGrid
        jobId={job.id}
        weeks={weeks}
        today={today}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        getDayInfo={getDayInfo}
        onEmptyDayPress={setPendingEntryDate}
      />

      {pendingEntryDate && (
        <CalendarDayEstimate
          date={pendingEntryDate}
          estimate={getDayEstimate(pendingEntryDate)}
          onLogShift={() => {
            const date = pendingEntryDate
            setPendingEntryDate(null)
            navigate(`/shift/${job.id}?date=${date}`)
          }}
          onDismiss={() => setPendingEntryDate(null)}
        />
      )}

      {weekStats && <CalendarWeekStats stats={weekStats} />}
    </div>
  )
}
