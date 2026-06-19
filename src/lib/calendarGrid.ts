import { toDateString } from '@/lib/period'

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export interface CalendarDayCell {
  date: string
  inMonth: boolean
  dayNumber: number
  weekday: number
}

export function buildMonthGrid(viewMonth: Date): CalendarDayCell[][] {
  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leading = firstOfMonth.getDay()

  const cells: CalendarDayCell[] = []

  for (let i = leading - 1; i >= 0; i--) {
    const d = new Date(year, month, -i)
    cells.push({
      date: toDateString(d),
      inMonth: false,
      dayNumber: d.getDate(),
      weekday: d.getDay(),
    })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day)
    cells.push({
      date: toDateString(d),
      inMonth: true,
      dayNumber: day,
      weekday: d.getDay(),
    })
  }

  let trailing = 1
  while (cells.length % 7 !== 0) {
    const d = new Date(year, month + 1, trailing)
    cells.push({
      date: toDateString(d),
      inMonth: false,
      dayNumber: d.getDate(),
      weekday: d.getDay(),
    })
    trailing++
  }

  const weeks: CalendarDayCell[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }
  return weeks
}
