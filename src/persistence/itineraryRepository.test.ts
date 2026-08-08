import { describe, expect, it } from 'vitest'
import { loadSeedItinerary, SEED_ITINERARY_ID } from '../domain/itinerary'
import { withCompleted } from '../domain/schedule'
import { createMemoryItineraryStore } from '../test/memoryItineraryStore'
import { loadItinerary, saveItinerary } from './itineraryRepository'
import { DB_NAME, DB_VERSION, KEY_PATH, STORE_NAME } from './itineraryStore'

describe('IndexedDB contract constants', () => {
  it('keeps the fixed database, version, store, and key path', () => {
    expect(DB_NAME).toBe('travel-day-runner')
    expect(DB_VERSION).toBe(1)
    expect(STORE_NAME).toBe('itineraries')
    expect(KEY_PATH).toBe('id')
  })
})

describe('initial seeding', () => {
  it('writes the validated seed once when the target itinerary is absent', async () => {
    const store = createMemoryItineraryStore()
    const loaded = await loadItinerary(store)

    expect(loaded).toEqual(loadSeedItinerary())
    expect(store.writes).toBe(1)
    expect(store.records.size).toBe(1)
    expect(store.records.get(SEED_ITINERARY_ID)).toEqual(loadSeedItinerary())
  })

  it('never overwrites an existing record with the seed', async () => {
    const existing = withCompleted(loadSeedItinerary(), 'item-001', true)
    const store = createMemoryItineraryStore([existing])

    const loaded = await loadItinerary(store)

    expect(loaded.items[0].completed).toBe(true)
    expect(store.writes).toBe(0)
    expect(store.records.size).toBe(1)
  })

  it('is idempotent across repeated initialization', async () => {
    const store = createMemoryItineraryStore()
    await loadItinerary(store)
    await loadItinerary(store)
    await loadItinerary(store)

    expect(store.writes).toBe(1)
    expect(store.records.size).toBe(1)
    expect(loadSeedItinerary().items).toHaveLength(9)
  })

  it('does not write anything when the seed itself fails validation', async () => {
    const store = createMemoryItineraryStore()
    const brokenSeed = { ...loadSeedItinerary(), date: '2026-02-30' }

    await expect(loadItinerary(store, brokenSeed)).rejects.toThrow()
    expect(store.writes).toBe(0)
    expect(store.records.size).toBe(0)
  })
})

describe('read failures', () => {
  it('rejects when the store read fails and leaves stored data untouched', async () => {
    const existing = loadSeedItinerary()
    const store = createMemoryItineraryStore([existing])
    store.readFailure = new Error('IndexedDB read failed')

    await expect(loadItinerary(store)).rejects.toThrow('IndexedDB read failed')
    expect(store.writes).toBe(0)
    expect(store.records.get(SEED_ITINERARY_ID)).toEqual(existing)
  })

  it('rejects an invalid stored record without deleting or reseeding it', async () => {
    const corrupt = { id: SEED_ITINERARY_ID, title: '壊れた記録', date: '2026-08-09', items: 'no' }
    const store = createMemoryItineraryStore([corrupt])

    await expect(loadItinerary(store)).rejects.toThrow()
    expect(store.writes).toBe(0)
    expect(store.records.get(SEED_ITINERARY_ID)).toEqual(corrupt)
  })

  it('rejects a stored record whose item fields are invalid', async () => {
    const seed = loadSeedItinerary()
    const corrupt = { ...seed, items: [{ ...seed.items[0], startTime: '25:00' }] }
    const store = createMemoryItineraryStore([corrupt])

    await expect(loadItinerary(store)).rejects.toThrow()
    expect(store.records.get(SEED_ITINERARY_ID)).toEqual(corrupt)
  })
})

describe('completion persistence', () => {
  it('persists a completion and returns it on the next load', async () => {
    const store = createMemoryItineraryStore()
    const initial = await loadItinerary(store)

    await saveItinerary(store, withCompleted(initial, 'item-001', true))
    const reloaded = await loadItinerary(store)

    expect(reloaded.items[0].completed).toBe(true)
    expect(store.records.size).toBe(1)
  })

  it('persists an undo and returns it on the next load', async () => {
    const store = createMemoryItineraryStore()
    const initial = await loadItinerary(store)

    await saveItinerary(store, withCompleted(initial, 'item-001', true))
    const afterComplete = await loadItinerary(store)
    await saveItinerary(store, withCompleted(afterComplete, 'item-001', false))
    const reloaded = await loadItinerary(store)

    expect(reloaded.items[0].completed).toBe(false)
    expect(store.records.size).toBe(1)
  })

  it('does not duplicate logical items when the aggregate is written repeatedly', async () => {
    const store = createMemoryItineraryStore()
    const initial = await loadItinerary(store)

    await saveItinerary(store, withCompleted(initial, 'item-002', true))
    await saveItinerary(store, withCompleted(initial, 'item-003', true))
    const reloaded = await loadItinerary(store)

    expect(reloaded.items).toHaveLength(9)
    expect(new Set(reloaded.items.map((item) => item.id)).size).toBe(9)
  })

  it('rejects a write failure and leaves the persisted record unchanged', async () => {
    const store = createMemoryItineraryStore()
    const initial = await loadItinerary(store)
    store.writeFailure = new Error('IndexedDB write failed')

    await expect(saveItinerary(store, withCompleted(initial, 'item-001', true))).rejects.toThrow(
      'IndexedDB write failed',
    )

    store.writeFailure = null
    const reloaded = await loadItinerary(store)
    expect(reloaded.items[0].completed).toBe(false)
  })
})
