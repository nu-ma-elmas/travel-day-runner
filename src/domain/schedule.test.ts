import { describe, expect, it } from 'vitest'
import type { Itinerary, ItineraryItem } from './itinerary'
import { loadSeedItinerary } from './itinerary'
import {
  criticalStatus,
  delayMinutes,
  isAllComplete,
  selectActiveCriticals,
  selectNext,
  selectNow,
  toScheduleOrder,
  withCompleted,
} from './schedule'
import { jstWallClockToEpochMs } from './time'

const DATE = '2026-08-09'

function at(time: string): number {
  return jstWallClockToEpochMs(DATE, time)
}

function item(overrides: Partial<ItineraryItem> & Pick<ItineraryItem, 'id' | 'startTime'>): ItineraryItem {
  return {
    title: `予定 ${overrides.id}`,
    location: '場所',
    note: '',
    completed: false,
    critical: false,
    ...overrides,
  }
}

function itinerary(items: ItineraryItem[]): Itinerary {
  return { id: 'fixture', title: 'fixture', date: DATE, items }
}

const seed = loadSeedItinerary()

function seedAt(time: string, completedIds: string[] = []) {
  const withState = completedIds.reduce(
    (current, id) => withCompleted(current, id, true),
    seed,
  )
  return { scheduled: toScheduleOrder(withState), nowMs: at(time), itinerary: withState }
}

describe('schedule order', () => {
  it('orders by startTime ascending', () => {
    const { scheduled } = seedAt('10:00')
    expect(scheduled.map((entry) => entry.item.id)).toEqual([
      'item-001',
      'item-002',
      'item-003',
      'item-004',
      'item-005',
      'item-006',
      'item-007',
      'item-008',
      'item-009',
    ])
  })

  it('breaks ties on the persisted items array index, not on endTime, title, or id', () => {
    const scheduled = toScheduleOrder(
      itinerary([
        item({ id: 'z-later-index-first-time', startTime: '12:00', endTime: '12:05' }),
        item({ id: 'a-earlier-time', startTime: '11:00' }),
        item({ id: 'b-same-time', startTime: '12:00', endTime: '12:01' }),
      ]),
    )
    expect(scheduled.map((entry) => entry.item.id)).toEqual([
      'a-earlier-time',
      'z-later-index-first-time',
      'b-same-time',
    ])
    expect(scheduled.map((entry) => entry.index)).toEqual([1, 0, 2])
  })
})

describe('NOW and NEXT selection', () => {
  it('has no NOW before the trip and makes the first incomplete item NEXT', () => {
    const { scheduled, nowMs } = seedAt('09:00')
    expect(selectNow(scheduled, nowMs)).toBeNull()
    expect(selectNext(scheduled, nowMs)?.item.id).toBe('item-001')
    expect(selectNext(scheduled, nowMs)?.item.startTime).toBe('10:00')
  })

  it('selects the earliest started incomplete item as NOW and the following incomplete item as NEXT', () => {
    const { scheduled, nowMs } = seedAt('12:30', ['item-001', 'item-002'])
    expect(selectNow(scheduled, nowMs)?.item.id).toBe('item-003')
    expect(selectNext(scheduled, nowMs)?.item.id).toBe('item-004')
  })

  it('does not auto-skip an incomplete item once its startTime has passed', () => {
    const { scheduled, nowMs } = seedAt('16:50')
    expect(selectNow(scheduled, nowMs)?.item.id).toBe('item-001')
    expect(delayMinutes(selectNow(scheduled, nowMs)!, nowMs)).toBe(410)
  })

  it('does not auto-complete an item when its endTime has passed', () => {
    const { scheduled, nowMs, itinerary: current } = seedAt('11:00')
    expect(current.items[0].completed).toBe(false)
    expect(selectNow(scheduled, nowMs)?.item.id).toBe('item-001')
  })

  it('reports no delay before or exactly at the start time', () => {
    const { scheduled, nowMs } = seedAt('10:00')
    expect(delayMinutes(selectNow(scheduled, nowMs)!, nowMs)).toBe(0)
  })

  it('allows NOW and NEXT to share the same startTime, ordered by items array index', () => {
    const fixture = itinerary([
      item({ id: 'first-at-12', startTime: '12:00' }),
      item({ id: 'second-at-12', startTime: '12:00' }),
      item({ id: 'later', startTime: '13:00' }),
    ])
    const scheduled = toScheduleOrder(fixture)
    expect(selectNow(scheduled, at('12:00'))?.item.id).toBe('first-at-12')
    expect(selectNext(scheduled, at('12:00'))?.item.id).toBe('second-at-12')
  })

  it('promotes the next same-startTime incomplete item to NOW when the first is completed', () => {
    const fixture = itinerary([
      item({ id: 'first-at-12', startTime: '12:00' }),
      item({ id: 'second-at-12', startTime: '12:00' }),
      item({ id: 'later', startTime: '13:00' }),
    ])
    const after = toScheduleOrder(withCompleted(fixture, 'first-at-12', true))
    expect(selectNow(after, at('12:00'))?.item.id).toBe('second-at-12')
    expect(selectNext(after, at('12:00'))?.item.id).toBe('later')
  })

  it('has no NEXT when only NOW remains incomplete', () => {
    const fixture = itinerary([
      item({ id: 'only', startTime: '12:00' }),
      item({ id: 'done', startTime: '13:00', completed: true }),
    ])
    const scheduled = toScheduleOrder(fixture)
    expect(selectNow(scheduled, at('14:00'))?.item.id).toBe('only')
    expect(selectNext(scheduled, at('14:00'))).toBeNull()
  })

  it('reports all complete when every item is completed', () => {
    const allIds = seed.items.map((entry) => entry.id)
    const { scheduled, nowMs, itinerary: current } = seedAt('21:00', allIds)
    expect(isAllComplete(current)).toBe(true)
    expect(selectNow(scheduled, nowMs)).toBeNull()
    expect(selectNext(scheduled, nowMs)).toBeNull()
  })
})

describe('critical deadline states', () => {
  const deadline = at('16:45')

  it('is not active 31 minutes before the deadline', () => {
    const { scheduled } = seedAt('16:14')
    expect(selectActiveCriticals(scheduled, at('16:14'))).toEqual([])
  })

  it('becomes active exactly 30 minutes before the deadline', () => {
    const { scheduled } = seedAt('16:15')
    const active = selectActiveCriticals(scheduled, at('16:15'))
    expect(active.map((entry) => entry.item.id)).toEqual(['item-008'])
    expect(criticalStatus(deadline, at('16:15'))).toEqual({ kind: 'before', minutes: 30 })
  })

  it('reports one remaining minute one minute before the deadline', () => {
    expect(criticalStatus(deadline, at('16:44'))).toEqual({ kind: 'before', minutes: 1 })
  })

  it('reports the deadline itself as reached', () => {
    expect(criticalStatus(deadline, at('16:45'))).toEqual({ kind: 'due' })
    expect(criticalStatus(deadline, at('16:45') + 59_000)).toEqual({ kind: 'due' })
  })

  it('reports whole minutes of overdue time after the deadline', () => {
    expect(criticalStatus(deadline, at('16:50'))).toEqual({ kind: 'overdue', minutes: 5 })
  })

  it('evaluates item-009 against its 20:00 criticalTime, not its 19:15 startTime', () => {
    expect(selectActiveCriticals(seedAt('19:15').scheduled, at('19:15')).map((e) => e.item.id)).toEqual([
      'item-008',
    ])
    expect(selectActiveCriticals(seedAt('19:29').scheduled, at('19:29')).map((e) => e.item.id)).toEqual([
      'item-008',
    ])
    const atActivation = selectActiveCriticals(seedAt('19:30').scheduled, at('19:30'))
    expect(atActivation.map((entry) => entry.item.id)).toEqual(['item-008', 'item-009'])
  })

  it('keeps NOW and NEXT independent of critical evaluation', () => {
    const { scheduled, nowMs } = seedAt('16:50', ['item-001', 'item-002', 'item-003'])
    expect(selectNow(scheduled, nowMs)?.item.id).toBe('item-004')
    expect(selectActiveCriticals(scheduled, nowMs).map((entry) => entry.item.id)).toEqual([
      'item-008',
    ])
  })

  it('shows an overdue critical alongside a later active critical, deadline ascending', () => {
    const { scheduled } = seedAt('19:45')
    const active = selectActiveCriticals(scheduled, at('19:45'))
    expect(active.map((entry) => entry.item.id)).toEqual(['item-008', 'item-009'])
    expect(criticalStatus(active[0].criticalDeadlineMs, at('19:45'))).toEqual({
      kind: 'overdue',
      minutes: 180,
    })
    expect(criticalStatus(active[1].criticalDeadlineMs, at('19:45'))).toEqual({
      kind: 'before',
      minutes: 15,
    })
  })

  it('orders criticals with the same deadline by the persisted items array index', () => {
    const fixture = itinerary([
      item({ id: 'later-index', startTime: '18:00', critical: true, criticalTime: '20:00' }),
      item({ id: 'earlier-deadline', startTime: '19:00', critical: true }),
      item({ id: 'same-deadline', startTime: '20:00', critical: true }),
    ])
    const active = selectActiveCriticals(toScheduleOrder(fixture), at('19:30'))
    expect(active.map((entry) => entry.item.id)).toEqual([
      'earlier-deadline',
      'later-index',
      'same-deadline',
    ])
  })

  it('removes only the completed critical from the active list', () => {
    const { scheduled } = seedAt('19:45', ['item-008'])
    expect(selectActiveCriticals(scheduled, at('19:45')).map((entry) => entry.item.id)).toEqual([
      'item-009',
    ])
  })
})

describe('completion state changes', () => {
  it('marks an item complete and back to incomplete without touching other items', () => {
    const completed = withCompleted(seed, 'item-001', true)
    expect(completed.items[0].completed).toBe(true)
    expect(completed.items.slice(1).every((entry) => entry.completed === false)).toBe(true)

    const undone = withCompleted(completed, 'item-001', false)
    expect(undone.items.every((entry) => entry.completed === false)).toBe(true)
  })

  it('recalculates NOW and NEXT after completion and after undo', () => {
    const nowMs = at('12:30')
    const initial = toScheduleOrder(seed)
    expect(selectNow(initial, nowMs)?.item.id).toBe('item-001')
    expect(selectNext(initial, nowMs)?.item.id).toBe('item-002')

    const completed = withCompleted(seed, 'item-001', true)
    const afterComplete = toScheduleOrder(completed)
    expect(selectNow(afterComplete, nowMs)?.item.id).toBe('item-002')
    expect(selectNext(afterComplete, nowMs)?.item.id).toBe('item-003')

    const afterUndo = toScheduleOrder(withCompleted(completed, 'item-001', false))
    expect(selectNow(afterUndo, nowMs)?.item.id).toBe('item-001')
    expect(selectNext(afterUndo, nowMs)?.item.id).toBe('item-002')
  })
})
