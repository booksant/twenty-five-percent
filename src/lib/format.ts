export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatHours(hours: number): string {
  if (hours === 0) return '0h'
  const whole = Math.floor(hours)
  const mins = Math.round((hours - whole) * 60)
  if (mins === 0) return `${whole}h`
  return `${whole}h ${mins}m`
}

export function formatRate(amount: number): string {
  return `${formatCurrency(amount)}/hr`
}

export function formatDeltaPercent(current: number, previous: number): string {
  if (previous === 0) {
    if (current === 0) return '0%'
    return '—'
  }
  const pct = ((current - previous) / previous) * 100
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct.toFixed(0)}%`
}

export function formatPercent(value: number | null): string {
  if (value == null) return '—'
  return `${value.toFixed(1)}%`
}

export function parsePercentInput(value: string): number {
  if (!value || value === '.') return 0
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

export function formatPercentInputDisplay(value: string): string {
  if (!value || value === '.') return '0%'
  return `${value}%`
}

export function formatWageInputDisplay(value: string): string {
  return `${formatMoneyInputDisplay(value)}/hr`
}

export function parseMoneyInput(value: string): number {
  if (!value || value === '.') return 0
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

export function formatMoneyInputDisplay(value: string): string {
  return formatCurrency(parseMoneyInput(value))
}

export function appendPadDigit(current: string, digit: string): string {
  if (digit === '.') {
    if (current.includes('.')) return current
    return current === '' ? '0.' : `${current}.`
  }
  if (digit === 'backspace') return current.slice(0, -1)
  const next = current === '0' && digit !== '.' ? digit : `${current}${digit}`
  const [, decimals] = next.split('.')
  if (decimals && decimals.length > 2) return current
  return next
}

export function formatCompactCurrency(amount: number): string {
  if (amount <= 0) return ''
  if (amount >= 10000) return `$${Math.round(amount / 1000)}k`
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}k`
  return `$${Math.round(amount)}`
}

export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date)
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}
