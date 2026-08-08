import type { Itinerary, ItineraryItem } from './itinerary'
import { elapsedMinutes, jstWallClockToEpochMs, MINUTE_MS, minutesUntil } from './time'

/** An Active Critical starts exactly 30 minutes before its deadline. */
export const CRITICAL_LEAD_MS = 30 * MINUTE_MS

export type ScheduledItem = {
  item: ItineraryItem
  /** Index inside the persisted `items` array; the only tie-breaker for equal `startTime`. */
  index: number
  startMs: number
  endMs: number | null
  /** `criticalTime ?? startTime`. Never used for NOW/NEXT. */
  criticalDeadlineMs: number
}

/**
 * Schedule order: `startTime` ascending, then the persisted `items` array index ascending.
 * `endTime`, `title`, `id` and every other field are deliberately not tie-breakers.
 */
export function toScheduleOrder(itinerary: Itinerary): ScheduledItem[] {
  return itinerary.items
    .map((item, index) => ({
      item,
      index,
      startMs: jstWallClockToEpochMs(itinerary.date, item.startTime),
      endMs: item.endTime ? jstWallClockToEpochMs(itinerary.date, item.endTime) : null,
      criticalDeadlineMs: jstWallClockToEpochMs(
        itinerary.date,
        item.criticalTime ?? item.startTime,
      ),
    }))
    .sort((a, b) => a.startMs - b.startMs || a.index - b.index)
}

/** NOW: the first started, incomplete item in schedule order. Time alone never skips an item. */
export function selectNow(scheduled: ScheduledItem[], nowMs: number): ScheduledItem | null {
  return scheduled.find((entry) => entry.startMs <= nowMs && !entry.item.completed) ?? null
}

/**
 * NEXT: the first incomplete item after NOW in schedule order. With no NOW (before the trip, or
 * once every started item is complete) it is the first incomplete item in schedule order.
 * An item sharing NOW's `startTime` is allowed to be NEXT.
 */
export function selectNext(scheduled: ScheduledItem[], nowMs: number): ScheduledItem | null {
  const now = selectNow(scheduled, nowMs)
  if (!now) return scheduled.find((entry) => !entry.item.completed) ?? null
  const nowPosition = scheduled.indexOf(now)
  return scheduled.slice(nowPosition + 1).find((entry) => !entry.item.completed) ?? null
}

/**
 * Every Active Critical, ordered by `criticalDeadline` ascending then persisted `items` index
 * ascending. An overdue Critical never hides a later one, and completing one removes only itself.
 */
export function selectActiveCriticals(
  scheduled: ScheduledItem[],
  nowMs: number,
): ScheduledItem[] {
  return scheduled
    .filter(
      (entry) =>
        entry.item.critical &&
        !entry.item.completed &&
        nowMs >= entry.criticalDeadlineMs - CRITICAL_LEAD_MS,
    )
    .sort((a, b) => a.criticalDeadlineMs - b.criticalDeadlineMs || a.index - b.index)
}

export type CriticalStatus =
  | { kind: 'before'; minutes: number }
  | { kind: 'due' }
  | { kind: 'overdue'; minutes: number }

/**
 * Deadline state. The deadline minute itself is `due`; only a fully elapsed minute is `overdue`.
 */
export function criticalStatus(deadlineMs: number, nowMs: number): CriticalStatus {
  if (nowMs < deadlineMs) return { kind: 'before', minutes: minutesUntil(deadlineMs, nowMs) }
  const overdue = elapsedMinutes(deadlineMs, nowMs)
  return overdue < 1 ? { kind: 'due' } : { kind: 'overdue', minutes: overdue }
}

/** Whole minutes NOW is running behind its `startTime`; 0 when it is not late. */
export function delayMinutes(entry: ScheduledItem, nowMs: number): number {
  return Math.max(0, elapsedMinutes(entry.startMs, nowMs))
}

export function isAllComplete(itinerary: Itinerary): boolean {
  return itinerary.items.every((item) => item.completed)
}

/** Returns a new itinerary with one item's `completed` flag replaced. */
export function withCompleted(
  itinerary: Itinerary,
  itemId: string,
  completed: boolean,
): Itinerary {
  return {
    ...itinerary,
    items: itinerary.items.map((item) => (item.id === itemId ? { ...item, completed } : item)),
  }
}
