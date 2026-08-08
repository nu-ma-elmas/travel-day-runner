import { describe, expect, it } from 'vitest'
import {
  elapsedMinutes,
  jstWallClockToEpochMs,
  minutesUntil,
  parseNowParam,
  readNowParam,
  resolveCurrentTime,
} from './time'

const REAL_NOW = Date.parse('2026-08-09T09:00:00+09:00')

describe('jst wall clock conversion', () => {
  it('normalizes itinerary wall-clock values with the fixed Asia/Tokyo offset', () => {
    expect(jstWallClockToEpochMs('2026-08-09', '16:17')).toBe(
      Date.parse('2026-08-09T16:17:00+09:00'),
    )
    expect(jstWallClockToEpochMs('2026-08-09', '00:00')).toBe(
      Date.parse('2026-08-09T00:00:00+09:00'),
    )
    expect(jstWallClockToEpochMs('2026-08-09', '23:59')).toBe(
      Date.parse('2026-08-09T23:59:00+09:00'),
    )
  })

  it('does not depend on the device timezone interpretation of the same string', () => {
    // A device-local parse of `2026-08-09T20:00` would differ outside JST; the contract value does not.
    expect(jstWallClockToEpochMs('2026-08-09', '20:00')).toBe(1786273200000)
    expect(new Date(1786273200000).toISOString()).toBe('2026-08-09T11:00:00.000Z')
  })
})

describe('minute arithmetic', () => {
  it('counts only fully elapsed minutes as elapsed', () => {
    const base = Date.parse('2026-08-09T16:45:00+09:00')
    expect(elapsedMinutes(base, base)).toBe(0)
    expect(elapsedMinutes(base, base + 59_000)).toBe(0)
    expect(elapsedMinutes(base, base + 5 * 60_000)).toBe(5)
  })

  it('counts a partial minute as one remaining minute', () => {
    const base = Date.parse('2026-08-09T16:45:00+09:00')
    expect(minutesUntil(base, base - 30 * 60_000)).toBe(30)
    expect(minutesUntil(base, base - 60_000)).toBe(1)
    expect(minutesUntil(base, base - 1_000)).toBe(1)
    expect(minutesUntil(base, base)).toBe(0)
  })
})

describe('?now= test hook', () => {
  it('accepts an exact valid YYYY-MM-DDTHH:mm value as Asia/Tokyo wall-clock time', () => {
    expect(parseNowParam('2026-08-09T16:17')).toBe(Date.parse('2026-08-09T16:17:00+09:00'))
    expect(resolveCurrentTime('?now=2026-08-09T16:17', REAL_NOW)).toBe(
      Date.parse('2026-08-09T16:17:00+09:00'),
    )
  })

  it('accepts the boundary hours and minutes', () => {
    expect(parseNowParam('2026-08-09T00:00')).toBe(Date.parse('2026-08-09T00:00:00+09:00'))
    expect(parseNowParam('2026-08-09T23:59')).toBe(Date.parse('2026-08-09T23:59:00+09:00'))
  })

  it.each([
    ['seconds', '2026-08-09T16:17:00'],
    ['Z suffix', '2026-08-09T16:17Z'],
    ['explicit offset', '2026-08-09T16:17+09:00'],
    ['space separator', '2026-08-09 16:17'],
    ['non-existent date', '2026-02-30T10:00'],
    ['non-existent month', '2026-13-01T10:00'],
    ['invalid hour', '2026-08-09T24:00'],
    ['invalid minute', '2026-08-09T10:60'],
    ['unpadded date parts', '2026-8-9T10:00'],
    ['date only', '2026-08-09'],
    ['leading noise', 'x2026-08-09T10:00'],
    ['trailing noise', '2026-08-09T10:00x'],
    ['empty string', ''],
    ['malformed string', 'now'],
  ])('rejects %s and falls back to the real current time', (_label, value) => {
    expect(parseNowParam(value)).toBeNull()
    expect(resolveCurrentTime(`?now=${encodeURIComponent(value)}`, REAL_NOW)).toBe(REAL_NOW)
  })

  it('falls back to the real current time when the query parameter is absent', () => {
    expect(readNowParam('')).toBeNull()
    expect(resolveCurrentTime('', REAL_NOW)).toBe(REAL_NOW)
    expect(resolveCurrentTime('?other=1', REAL_NOW)).toBe(REAL_NOW)
  })
})
