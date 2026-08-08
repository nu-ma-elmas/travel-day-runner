import { isRealCalendarDate } from './itinerary'

/** The itinerary contract is fixed to Asia/Tokyo (UTC+09:00), independent of the device timezone. */
export const JST_OFFSET_MINUTES = 9 * 60

export const MINUTE_MS = 60_000

/** Strict `YYYY-MM-DDTHH:mm`; no seconds, no `Z`, no offset, no partial match. */
const NOW_PARAM_PATTERN = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)$/

/**
 * Converts an Asia/Tokyo wall-clock date and time into an absolute instant, so comparisons never
 * depend on the device timezone.
 */
export function jstWallClockToEpochMs(date: string, time: string): number {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  return Date.UTC(year, month - 1, day, hour, minute) - JST_OFFSET_MINUTES * MINUTE_MS
}

/**
 * Parses the `?now=` Human Verification hook. Anything that is not an exact, real
 * `YYYY-MM-DDTHH:mm` value returns `null` so the caller can fall back to the real current time
 * instead of failing.
 */
export function parseNowParam(rawValue: string | null | undefined): number | null {
  if (typeof rawValue !== 'string') return null
  const match = NOW_PARAM_PATTERN.exec(rawValue)
  if (!match) return null
  const [, date, hour, minute] = match
  if (!isRealCalendarDate(date)) return null
  return jstWallClockToEpochMs(date, `${hour}:${minute}`)
}

/** Reads the `now` query parameter out of a `location.search` string. */
export function readNowParam(search: string): string | null {
  return new URLSearchParams(search).get('now')
}

/**
 * Resolves the current instant: a valid `?now=` value wins, an invalid one is ignored silently.
 */
export function resolveCurrentTime(search: string, realNowMs: number): number {
  return parseNowParam(readNowParam(search)) ?? realNowMs
}

/** Whole minutes already elapsed since `fromMs`. Never rounds an incomplete minute up. */
export function elapsedMinutes(fromMs: number, nowMs: number): number {
  return Math.floor((nowMs - fromMs) / MINUTE_MS)
}

/** Minutes still remaining until `untilMs`. A partial minute still counts as one remaining minute. */
export function minutesUntil(untilMs: number, nowMs: number): number {
  return Math.ceil((untilMs - nowMs) / MINUTE_MS)
}
