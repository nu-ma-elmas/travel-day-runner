import { z } from 'zod'
import seedJson from '../data/itinerary.json'

/** `HH:mm` in Asia/Tokyo wall-clock time. */
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/** `YYYY-MM-DD`. Calendar validity is checked separately by `isRealCalendarDate`. */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Rejects values such as `2026-02-30` that match the pattern but do not exist. */
export function isRealCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const utc = new Date(Date.UTC(year, month - 1, day))
  return (
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day
  )
}

export const itineraryItemSchema = z.object({
  id: z.string().min(1),
  startTime: z.string().regex(TIME_PATTERN),
  endTime: z.string().regex(TIME_PATTERN).optional(),
  title: z.string().min(1),
  location: z.string().min(1),
  note: z.string(),
  completed: z.boolean(),
  critical: z.boolean(),
  criticalTime: z.string().regex(TIME_PATTERN).optional(),
})

export const itinerarySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  date: z.string().refine(isRealCalendarDate),
  items: z
    .array(itineraryItemSchema)
    .min(1)
    .refine((items) => new Set(items.map((item) => item.id)).size === items.length, {
      message: 'item ids must be unique',
    }),
})

export type ItineraryItem = z.infer<typeof itineraryItemSchema>
export type Itinerary = z.infer<typeof itinerarySchema>

/**
 * Bundled seed. It is only used when the target itinerary is absent from IndexedDB; it never
 * overwrites a stored record. Parsing here keeps an invalid seed from reaching persistence.
 */
export function parseItinerary(value: unknown): Itinerary {
  return itinerarySchema.parse(value)
}

export const SEED_ITINERARY_ID = 'chichibu-2026-08-09'

export function loadSeedItinerary(): Itinerary {
  return parseItinerary(seedJson)
}
