import type { Itinerary } from '../domain/itinerary'
import type { ItineraryStore } from '../persistence/itineraryStore'

/**
 * In-memory double for the IndexedDB boundary. It keeps raw stored values so tests can plant
 * corrupt records, and it can be told to fail reads or writes to exercise the failure paths.
 */
export type MemoryItineraryStore = ItineraryStore & {
  records: Map<string, unknown>
  readFailure: Error | null
  writeFailure: Error | null
  reads: number
  writes: number
}

export function createMemoryItineraryStore(initialRecords: unknown[] = []): MemoryItineraryStore {
  const records = new Map<string, unknown>()
  for (const record of initialRecords) {
    records.set(String((record as { id?: unknown }).id), structuredClone(record))
  }

  const store: MemoryItineraryStore = {
    records,
    readFailure: null,
    writeFailure: null,
    reads: 0,
    writes: 0,
    async get(id) {
      store.reads += 1
      if (store.readFailure) throw store.readFailure
      const value = records.get(id)
      return value === undefined ? undefined : structuredClone(value)
    },
    async put(itinerary: Itinerary) {
      store.writes += 1
      if (store.writeFailure) throw store.writeFailure
      records.set(itinerary.id, structuredClone(itinerary))
    },
  }

  return store
}
