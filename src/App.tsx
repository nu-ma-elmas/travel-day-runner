import { useCallback, useEffect, useMemo, useState } from 'react'
import { CriticalSection } from './components/CriticalSection'
import { NextSection } from './components/NextSection'
import { NowSection } from './components/NowSection'
import { TimelineSection } from './components/TimelineSection'
import type { Itinerary } from './domain/itinerary'
import {
  isAllComplete,
  selectActiveCriticals,
  selectNext,
  selectNow,
  toScheduleOrder,
  withCompleted,
} from './domain/schedule'
import { parseNowParam, readNowParam } from './domain/time'
import { createDefaultStore, loadItinerary, saveItinerary } from './persistence/itineraryRepository'
import type { ItineraryStore } from './persistence/itineraryStore'
import { formatTripDate } from './ui/format'

const READ_FAILURE_MESSAGE = '旅程を読み込めませんでした。'
const WRITE_FAILURE_MESSAGE = '完了状態を保存できませんでした。通信や保存領域を確認して、もう一度お試しください。'
const TICK_INTERVAL_MS = 10_000

type Props = {
  store?: ItineraryStore
  search?: string
  getRealNow?: () => number
}

function currentSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search
}

function App({ store, search, getRealNow = Date.now }: Props) {
  const [activeStore] = useState<ItineraryStore>(() => store ?? createDefaultStore())
  const [itinerary, setItinerary] = useState<Itinerary | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [saveFailed, setSaveFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  // A valid `?now=` freezes the clock for Human Verification; anything else uses the real time.
  const fixedNowMs = useMemo(
    () => parseNowParam(readNowParam(search ?? currentSearch())),
    [search],
  )
  const [realNowMs, setRealNowMs] = useState(getRealNow)
  const nowMs = fixedNowMs ?? realNowMs

  useEffect(() => {
    if (fixedNowMs !== null) return
    const timer = setInterval(() => setRealNowMs(getRealNow()), TICK_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [fixedNowMs, getRealNow])

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    loadItinerary(activeStore).then(
      (loaded) => {
        if (cancelled) return
        setItinerary(loaded)
        setStatus('ready')
      },
      () => {
        if (cancelled) return
        setItinerary(null)
        setStatus('error')
      },
    )
    return () => {
      cancelled = true
    }
  }, [activeStore, reloadCount])

  /**
   * Persist first, then update the screen. A failed write is reported and leaves the displayed
   * state equal to the stored state, so a reload can never contradict what was shown. Every
   * completion control is blocked while a write is in flight, so two toggles cannot race and
   * overwrite each other with a stale aggregate.
   */
  const handleToggle = useCallback(
    async (itemId: string, completed: boolean) => {
      if (!itinerary || saving) return
      const updated = withCompleted(itinerary, itemId, completed)
      setSaving(true)
      try {
        await saveItinerary(activeStore, updated)
        setItinerary(updated)
        setSaveFailed(false)
      } catch {
        setSaveFailed(true)
      } finally {
        setSaving(false)
      }
    },
    [activeStore, itinerary, saving],
  )

  const view = useMemo(() => {
    if (!itinerary) return null
    const scheduled = toScheduleOrder(itinerary)
    return {
      scheduled,
      now: selectNow(scheduled, nowMs),
      next: selectNext(scheduled, nowMs),
      criticals: selectActiveCriticals(scheduled, nowMs),
      allComplete: isAllComplete(itinerary),
    }
  }, [itinerary, nowMs])

  return (
    <>
      <header className="site-header">
        <h1>{itinerary ? itinerary.title : 'Travel Day Runner'}</h1>
        {itinerary ? <p className="trip-date">{formatTripDate(itinerary.date)}</p> : null}
      </header>
      <main id="main-content">
        {status === 'loading' ? (
          <p className="entry-empty" role="status">
            旅程を読み込んでいます…
          </p>
        ) : null}

        {status === 'error' ? (
          <section className="panel panel-error" aria-labelledby="error-heading">
            <h2 id="error-heading" className="panel-label">
              読み込みエラー
            </h2>
            <p>{READ_FAILURE_MESSAGE}</p>
            <button
              type="button"
              className="completion-button"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              再読み込み
            </button>
          </section>
        ) : null}

        {status === 'ready' && view ? (
          <>
            {saveFailed ? (
              <p className="save-error" role="alert">
                {WRITE_FAILURE_MESSAGE}
              </p>
            ) : null}

            <CriticalSection
              entries={view.criticals}
              nowMs={nowMs}
              saving={saving}
              onToggle={handleToggle}
            />

            {view.allComplete ? (
              <section className="panel panel-complete" aria-labelledby="complete-heading">
                <h2 id="complete-heading" className="panel-label">
                  TODAY COMPLETE
                </h2>
                <p>すべての予定が完了しました。</p>
              </section>
            ) : (
              <>
                <NowSection
                  entry={view.now}
                  nowMs={nowMs}
                  saving={saving}
                  onToggle={handleToggle}
                />
                <NextSection entry={view.next} nowMs={nowMs} />
              </>
            )}

            <TimelineSection
              entries={view.scheduled}
              nowItemId={view.now?.item.id ?? null}
              nextItemId={view.next?.item.id ?? null}
              criticalItemIds={view.criticals.map((entry) => entry.item.id)}
              saving={saving}
              onToggle={handleToggle}
            />
          </>
        ) : null}
      </main>
    </>
  )
}

export default App
