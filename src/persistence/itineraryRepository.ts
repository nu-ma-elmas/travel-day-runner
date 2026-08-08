import type { Itinerary } from '../domain/itinerary'
import { loadSeedItinerary, parseItinerary } from '../domain/itinerary'
import type { ItineraryStore } from './itineraryStore'
import { createIndexedDbStore } from './itineraryStore'

/**
 * Reads the itinerary that the app runs on. The bundled seed is validated and written only when
 * the target record is absent; an existing record is returned untouched, so completed state is
 * never reset. Any read or validation failure rejects instead of repairing or reseeding.
 */
export async function loadItinerary(
  store: ItineraryStore,
  seed: Itinerary = loadSeedItinerary(),
): Promise<Itinerary> {
  const stored = await store.get(seed.id)
  if (stored === undefined || stored === null) {
    const validatedSeed = parseItinerary(seed)
    await store.put(validatedSeed)
    return validatedSeed
  }
  return parseItinerary(stored)
}

/** Persists the whole aggregate. A rejected promise must never be shown as a successful save. */
export async function saveItinerary(store: ItineraryStore, itinerary: Itinerary): Promise<void> {
  await store.put(parseItinerary(itinerary))
}

/** Default store for the running app; created lazily so tests can inject their own. */
export function createDefaultStore(): ItineraryStore {
  return createIndexedDbStore(typeof indexedDB === 'undefined' ? undefined : indexedDB)
}
