import { describe, expect, it } from 'vitest'
import { loadSeedItinerary } from '../domain/itinerary'
import { createIndexedDbStore, DB_NAME, DB_VERSION, KEY_PATH, STORE_NAME } from './itineraryStore'

/**
 * jsdom provides no IndexedDB, and no IndexedDB polyfill dependency is approved for this MVP, so
 * these tests drive the adapter against a minimal stand-in that plays the browser's role: it fires
 * the same events in the same order. They verify how the adapter uses the API — database name,
 * version, store creation, transaction modes, and failure propagation — not browser conformance.
 * Real IndexedDB behaviour is confirmed in the production Human Verification.
 */

type FakeOptions = {
  existingStores?: string[]
  failOpen?: boolean
  failRequest?: boolean
  abortTransaction?: boolean
}

type FakeCalls = {
  opens: Array<{ name: string; version: number }>
  createdStores: Array<{ name: string; keyPath: unknown }>
  transactions: Array<{ store: string; mode: string }>
}

function createFakeIndexedDb(options: FakeOptions = {}) {
  const records = new Map<string, unknown>()
  const storeNames = new Set(options.existingStores ?? [])
  const calls: FakeCalls = { opens: [], createdStores: [], transactions: [] }

  function settle<T>(request: { onsuccess: (() => void) | null; onerror: (() => void) | null; result: T; error: unknown }, failed: boolean) {
    setTimeout(() => {
      if (failed) request.onerror?.()
      else request.onsuccess?.()
    }, 0)
  }

  function makeRequest<T>(result: T, failed: boolean) {
    const request = {
      result,
      error: failed ? new Error('fake request failed') : null,
      onsuccess: null as (() => void) | null,
      onerror: null as (() => void) | null,
    }
    settle(request, failed)
    return request as unknown as IDBRequest<T>
  }

  const database = {
    objectStoreNames: { contains: (name: string) => storeNames.has(name) },
    createObjectStore(name: string, parameters: { keyPath: string }) {
      calls.createdStores.push({ name, keyPath: parameters.keyPath })
      storeNames.add(name)
    },
    transaction(storeName: string, mode: string) {
      calls.transactions.push({ store: storeName, mode })
      if (!storeNames.has(storeName)) throw new Error('NotFoundError: object store missing')
      const transaction = {
        error: options.abortTransaction ? new Error('fake transaction aborted') : null,
        oncomplete: null as (() => void) | null,
        onabort: null as (() => void) | null,
        onerror: null as (() => void) | null,
        objectStore: () => ({
          get: (id: string) => makeRequest(records.get(id), Boolean(options.failRequest)),
          put: (value: { id: string }) => {
            if (!options.failRequest && !options.abortTransaction) records.set(value.id, value)
            return makeRequest(value.id, Boolean(options.failRequest))
          },
        }),
      }
      setTimeout(() => {
        if (options.abortTransaction) transaction.onabort?.()
        else if (!options.failRequest) transaction.oncomplete?.()
      }, 0)
      return transaction as unknown as IDBTransaction
    },
  }

  const factory = {
    open(name: string, version: number) {
      calls.opens.push({ name, version })
      const request = {
        result: database,
        error: options.failOpen ? new Error('fake open failed') : null,
        onsuccess: null as (() => void) | null,
        onerror: null as (() => void) | null,
        onupgradeneeded: null as (() => void) | null,
        onblocked: null as (() => void) | null,
      }
      setTimeout(() => {
        if (options.failOpen) {
          request.onerror?.()
          return
        }
        request.onupgradeneeded?.()
        request.onsuccess?.()
      }, 0)
      return request as unknown as IDBOpenDBRequest
    },
  } as unknown as IDBFactory

  return { factory, records, calls }
}

describe('IndexedDB adapter', () => {
  it('opens the fixed database and creates the itineraries store with keyPath id', async () => {
    const fake = createFakeIndexedDb()
    const store = createIndexedDbStore(fake.factory)

    await store.get('any-id')

    expect(fake.calls.opens).toEqual([{ name: DB_NAME, version: DB_VERSION }])
    expect(fake.calls.createdStores).toEqual([{ name: STORE_NAME, keyPath: KEY_PATH }])
  })

  it('does not recreate the object store when it already exists', async () => {
    const fake = createFakeIndexedDb({ existingStores: [STORE_NAME] })
    const store = createIndexedDbStore(fake.factory)

    await store.get('any-id')

    expect(fake.calls.createdStores).toEqual([])
  })

  it('reuses one connection and uses readonly reads and readwrite writes', async () => {
    const fake = createFakeIndexedDb()
    const store = createIndexedDbStore(fake.factory)
    const seed = loadSeedItinerary()

    await store.put(seed)
    await store.get(seed.id)

    expect(fake.calls.opens).toHaveLength(1)
    expect(fake.calls.transactions).toEqual([
      { store: STORE_NAME, mode: 'readwrite' },
      { store: STORE_NAME, mode: 'readonly' },
    ])
  })

  it('round-trips one aggregate record keyed by its id', async () => {
    const fake = createFakeIndexedDb()
    const store = createIndexedDbStore(fake.factory)
    const seed = loadSeedItinerary()

    await store.put(seed)

    expect(await store.get(seed.id)).toEqual(seed)
    expect(fake.records.size).toBe(1)
  })

  it('resolves to undefined for an absent record instead of failing', async () => {
    const fake = createFakeIndexedDb()
    const store = createIndexedDbStore(fake.factory)

    expect(await store.get('missing')).toBeUndefined()
  })

  it('rejects when the database cannot be opened', async () => {
    const fake = createFakeIndexedDb({ failOpen: true })
    const store = createIndexedDbStore(fake.factory)

    await expect(store.get('any-id')).rejects.toThrow('fake open failed')
  })

  it('rejects when the object store is missing instead of recreating it', async () => {
    // A database that reports the store as present but refuses to open a transaction on it.
    const broken = createIndexedDbStore({
      open: () => {
        const request = {
          result: {
            objectStoreNames: { contains: () => true },
            createObjectStore: () => undefined,
            transaction: () => {
              throw new Error('NotFoundError: object store missing')
            },
          },
          onsuccess: null as (() => void) | null,
          onerror: null as (() => void) | null,
          onupgradeneeded: null as (() => void) | null,
          onblocked: null as (() => void) | null,
        }
        setTimeout(() => request.onsuccess?.(), 0)
        return request as unknown as IDBOpenDBRequest
      },
    } as unknown as IDBFactory)

    await expect(broken.get('any-id')).rejects.toThrow('object store missing')
  })

  it('rejects a failed read request', async () => {
    const fake = createFakeIndexedDb({ failRequest: true })
    const store = createIndexedDbStore(fake.factory)

    await expect(store.get('any-id')).rejects.toThrow('fake request failed')
  })

  it('rejects a failed write request and stores nothing', async () => {
    const fake = createFakeIndexedDb({ failRequest: true })
    const store = createIndexedDbStore(fake.factory)

    await expect(store.put(loadSeedItinerary())).rejects.toThrow('fake request failed')
    expect(fake.records.size).toBe(0)
  })

  it('rejects when the write transaction aborts before it commits', async () => {
    const fake = createFakeIndexedDb({ abortTransaction: true })
    const store = createIndexedDbStore(fake.factory)

    await expect(store.put(loadSeedItinerary())).rejects.toThrow('fake transaction aborted')
    expect(fake.records.size).toBe(0)
  })

  it('rejects when IndexedDB is unavailable in the environment', async () => {
    const store = createIndexedDbStore(undefined)

    await expect(store.get('any-id')).rejects.toThrow('IndexedDB is not available')
  })
})
