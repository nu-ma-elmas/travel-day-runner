import type { CriticalStatus } from '../domain/schedule'

/** `2026-08-09` -> `2026年8月9日`. Formatted from the stored JST parts, not from a Date. */
export function formatTripDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return `${year}年${month}月${day}日`
}

/** `10:00`–`10:15`, or just the start time when the item has no `endTime`. */
export function formatTimeRange(startTime: string, endTime?: string): string {
  return endTime ? `${startTime}〜${endTime}` : startTime
}

/** Deadline wording. Every state is distinct in text, never by color alone. */
export function criticalStatusText(status: CriticalStatus): string {
  if (status.kind === 'before') return `あと${status.minutes}分`
  if (status.kind === 'due') return '期限時刻です'
  return `${status.minutes}分超過`
}

export function delayText(minutes: number): string {
  return `${minutes}分遅れ`
}

export function startsInText(minutes: number): string {
  return `開始まであと${minutes}分`
}
