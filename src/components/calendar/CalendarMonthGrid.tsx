import { useNavigate } from 'react-router-dom'
import { WEEKDAY_LABELS, type CalendarDayCell } from '@/lib/calendarGrid'
import { formatCompactCurrency } from '@/lib/format'
import type { DayShiftInfo } from '@/hooks/useCalendar'

interface CalendarMonthGridProps {
  jobId: string
  weeks: CalendarDayCell[][]
  today: string
  selectedDate: string
  onSelectDate: (date: string) => void
  getDayInfo: (date: string) => DayShiftInfo
  onEmptyDayPress: (date: string) => void
}

export function CalendarMonthGrid({
  jobId,
  weeks,
  today,
  selectedDate,
  onSelectDate,
  getDayInfo,
  onEmptyDayPress,
}: CalendarMonthGridProps) {
  const navigate = useNavigate()

  function handleDayPress(date: string, info: DayShiftInfo) {
    onSelectDate(date)
    if (info.shift) {
      navigate(`/shift/${jobId}?date=${date}&shiftId=${info.shift.id}`)
      return
    }
    onEmptyDayPress(date)
  }

  return (
    <div className="rounded-card border border-hairline bg-surface p-card-pad">
      <div className="mb-2 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="py-1 text-center text-[10px] font-medium uppercase tracking-wide text-text-tertiary"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 gap-1">
            {week.map((day) => {
              const info = getDayInfo(day.date)
              const isToday = day.date === today
              const isSelected = day.date === selectedDate
              const hasShift = info.shiftCount > 0

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => handleDayPress(day.date, info)}
                  className={[
                    'flex min-h-[4.25rem] flex-col items-center rounded-tile px-0.5 py-1.5 text-center transition-colors',
                    isSelected ? 'border border-accent bg-glass' : 'border border-transparent',
                    isToday && !isSelected ? 'ring-1 ring-accent ring-inset' : '',
                    day.inMonth ? 'bg-elevated' : 'bg-base/60',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'font-numeric text-[10px] font-medium uppercase text-text-tertiary',
                      isToday ? 'text-accent' : '',
                    ].join(' ')}
                  >
                    {WEEKDAY_LABELS[day.weekday].slice(0, 1)}
                  </span>
                  <span
                    className={[
                      'font-numeric text-sm font-semibold leading-tight',
                      day.inMonth ? 'text-text-primary' : 'text-text-tertiary',
                      isToday ? 'text-accent-bright' : '',
                    ].join(' ')}
                  >
                    {day.dayNumber}
                  </span>
                  {hasShift && (
                    <span className="mt-0.5 font-numeric text-[10px] font-medium leading-tight text-received">
                      {formatCompactCurrency(info.earnings)}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
