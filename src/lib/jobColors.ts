const JOB_COLOR_PALETTE = [
  '#9b6dff',
  '#6c8cff',
  '#46d6a0',
  '#f5b45a',
  '#f87171',
  '#b794ff',
] as const

export function getJobColorDot(jobColorDot: string | undefined, index: number): string {
  if (jobColorDot) return jobColorDot
  return JOB_COLOR_PALETTE[index % JOB_COLOR_PALETTE.length]
}
