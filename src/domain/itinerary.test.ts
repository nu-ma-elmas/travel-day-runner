import { describe, expect, it } from 'vitest'
import { itinerarySchema, loadSeedItinerary, SEED_ITINERARY_ID } from './itinerary'

describe('bundled seed itinerary', () => {
  it('validates and contains exactly the nine approved items', () => {
    const seed = loadSeedItinerary()
    expect(seed.id).toBe(SEED_ITINERARY_ID)
    expect(seed.title).toBe('8月9日 秩父聖地巡礼ルート')
    expect(seed.date).toBe('2026-08-09')
    expect(seed.items).toHaveLength(9)
  })

  it('uses unique item ids', () => {
    const ids = loadSeedItinerary().items.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts with every item incomplete', () => {
    expect(loadSeedItinerary().items.every((item) => item.completed === false)).toBe(true)
  })

  it('marks only item-008 and item-009 as critical and gives item-009 a 20:00 criticalTime', () => {
    const seed = loadSeedItinerary()
    const critical = seed.items.filter((item) => item.critical).map((item) => item.id)
    expect(critical).toEqual(['item-008', 'item-009'])

    const item008 = seed.items.find((item) => item.id === 'item-008')
    const item009 = seed.items.find((item) => item.id === 'item-009')
    expect(item008?.startTime).toBe('16:45')
    expect(item008?.criticalTime).toBeUndefined()
    expect(item009?.startTime).toBe('19:15')
    expect(item009?.criticalTime).toBe('20:00')
  })

  it('does not contain a separate pseudo item for the 20:00 deadline', () => {
    expect(loadSeedItinerary().items.some((item) => item.startTime === '20:00')).toBe(false)
  })
})

describe('itinerary validation', () => {
  it('rejects an unparsable time value', () => {
    const seed = loadSeedItinerary()
    const broken = { ...seed, items: [{ ...seed.items[0], startTime: '9:00' }] }
    expect(itinerarySchema.safeParse(broken).success).toBe(false)
  })

  it('rejects a non-existent calendar date', () => {
    const broken = { ...loadSeedItinerary(), date: '2026-02-30' }
    expect(itinerarySchema.safeParse(broken).success).toBe(false)
  })

  it('rejects duplicated item ids', () => {
    const seed = loadSeedItinerary()
    const broken = { ...seed, items: [seed.items[0], { ...seed.items[1], id: seed.items[0].id }] }
    expect(itinerarySchema.safeParse(broken).success).toBe(false)
  })

  it('rejects a record with a missing required field', () => {
    const seed = loadSeedItinerary()
    const withoutCompleted: Record<string, unknown> = { ...seed.items[0] }
    delete withoutCompleted.completed
    const broken = { ...seed, items: [withoutCompleted] }
    expect(itinerarySchema.safeParse(broken).success).toBe(false)
  })
})
