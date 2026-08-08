import type { Itinerary } from '../domain/itinerary'

/** Fixed IndexedDB contract. Version 2 and schema migration are out of MVP scope. */
export const DB_NAME = 'travel-day-runner'
export const DB_VERSION = 1
export const STORE_NAME = 'itineraries'
export const KEY_PATH = 'id'

/**
 * The only storage boundary the application uses. One complete `Itinerary` aggregate is one
 * record; reads return the raw stored value so the caller can validate it.
 */
export type ItineraryStore = {
  get(id: string): Promise<unknown>
  put(itinerary: Itinerary): Promise<void>
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

function openDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: KEY_PATH })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'))
    request.onblocked = () => reject(new Error('IndexedDB open blocked'))
  })
}

/**
 * Real IndexedDB store. A missing object store, an unsupported version, or any failed request
 * rejects; nothing is deleted, repaired, or reseeded on failure.
 */
export function createIndexedDbStore(factory: IDBFactory | undefined): ItineraryStore {
  let connection: Promise<IDBDatabase> | null = null

  function database(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new Error('IndexedDB is not available'))
    connection ??= openDatabase(factory)
    return connection
  }

  return {
    async get(id) {
      const db = await database()
      const transaction = db.transaction(STORE_NAME, 'readonly')
      return requestToPromise(transaction.objectStore(STORE_NAME).get(id))
    },
    async put(itinerary) {
      const db = await database()
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const written = requestToPromise(transaction.objectStore(STORE_NAME).put(itinerary))
      const committed = new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve()
        transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB write aborted'))
        transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB write failed'))
      })
      // Both are awaited together so an abort that lands before the request settles is not
      // observed as an unhandled rejection.
      await Promise.all([written, committed])
    },
  }
}
