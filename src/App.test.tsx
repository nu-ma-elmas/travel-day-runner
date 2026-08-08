import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import type { Itinerary } from './domain/itinerary'
import { loadSeedItinerary, SEED_ITINERARY_ID } from './domain/itinerary'
import { withCompleted } from './domain/schedule'
import { jstWallClockToEpochMs } from './domain/time'
import type { MemoryItineraryStore } from './test/memoryItineraryStore'
import { createMemoryItineraryStore } from './test/memoryItineraryStore'

function renderApp(options: { search?: string; store?: MemoryItineraryStore; realNow?: string } = {}) {
  const store = options.store ?? createMemoryItineraryStore()
  const realNowMs = jstWallClockToEpochMs('2026-08-09', options.realNow ?? '09:00')
  const result = render(
    <App store={store} search={options.search ?? ''} getRealNow={() => realNowMs} />,
  )
  return { store, ...result }
}

function findTripHeading() {
  return screen.findByRole('heading', { level: 1, name: '8月9日 秩父聖地巡礼ルート' })
}

function region(name: RegExp) {
  return screen.getByRole('region', { name })
}

function storedItinerary(store: MemoryItineraryStore): Itinerary {
  return store.records.get(SEED_ITINERARY_ID) as Itinerary
}

describe('loading and trip header', () => {
  it('shows a loading state and then the trip title and date', async () => {
    renderApp()
    expect(screen.getByRole('status')).toHaveTextContent('旅程を読み込んでいます')

    expect(await findTripHeading()).toBeInTheDocument()
    expect(screen.getByText('2026年8月9日')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('seeds the itinerary only when the store has no record', async () => {
    const { store } = renderApp()
    await findTripHeading()

    expect(store.writes).toBe(1)
    expect(storedItinerary(store).items).toHaveLength(9)
  })

  it('keeps an existing stored record instead of reseeding it', async () => {
    const existing = withCompleted(loadSeedItinerary(), 'item-001', true)
    const store = createMemoryItineraryStore([existing])
    renderApp({ store, search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    expect(store.writes).toBe(0)
    expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着')
  })
})

describe('before the trip', () => {
  it('shows no NOW and makes the first item NEXT at 09:00', async () => {
    renderApp({ search: '?now=2026-08-09T09:00' })
    await findTripHeading()

    expect(within(region(/^NOW/)).getByText('進行中の予定はありません。')).toBeInTheDocument()

    const next = within(region(/^NEXT/))
    expect(next.getByRole('heading', { level: 3 })).toHaveTextContent('レンタカー受取')
    expect(next.getByText(/10:00〜10:15/)).toBeInTheDocument()
    expect(next.getByText(/開始まであと60分/)).toBeInTheDocument()
  })

  it('falls back to the real current time when ?now= is invalid', async () => {
    renderApp({ search: '?now=2026-13-40T99:99', realNow: '09:00' })
    await findTripHeading()

    expect(within(region(/^NOW/)).getByText('進行中の予定はありません。')).toBeInTheDocument()
    expect(within(region(/^NEXT/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      'レンタカー受取',
    )
  })
})

describe('NOW, NEXT, and delay', () => {
  it('keeps an overdue incomplete item as NOW and shows the delay in minutes', async () => {
    renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    const now = within(region(/^NOW/))
    expect(now.getByRole('heading', { level: 3 })).toHaveTextContent('レンタカー受取')
    expect(now.getByText('180分遅れ')).toBeInTheDocument()
    expect(within(region(/^NEXT/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着')
  })

  it('marks the current and next items in the timeline with text roles', async () => {
    renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    const entries = within(region(/タイムライン/)).getAllByRole('listitem')
    expect(within(entries[0]).getByText('NOW')).toBeInTheDocument()
    expect(within(entries[1]).getByText('NEXT')).toBeInTheDocument()
    expect(entries).toHaveLength(9)
  })
})

describe('completion and undo', () => {
  it('completes NOW, recalculates NOW and NEXT, and persists the change', async () => {
    const user = userEvent.setup()
    const { store } = renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    await user.click(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ }))

    await waitFor(() =>
      expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着'),
    )
    expect(within(region(/^NEXT/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      '長瀞駅〜岩畳の撮影',
    )
    expect(storedItinerary(store).items[0].completed).toBe(true)
  })

  it('returns a completed item to incomplete and recalculates NOW and NEXT', async () => {
    const user = userEvent.setup()
    const existing = withCompleted(loadSeedItinerary(), 'item-001', true)
    const store = createMemoryItineraryStore([existing])
    renderApp({ store, search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    await user.click(screen.getByRole('button', { name: /未完了に戻す.*レンタカー受取/ }))

    await waitFor(() =>
      expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent(
        'レンタカー受取',
      ),
    )
    expect(storedItinerary(store).items[0].completed).toBe(false)
  })

  it('keeps the completed state after a reload', async () => {
    const user = userEvent.setup()
    const { store, unmount } = renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    await user.click(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ }))
    await waitFor(() =>
      expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着'),
    )
    unmount()

    render(<App store={store} search="?now=2026-08-09T13:00" />)
    await findTripHeading()
    expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着')
  })

  it('advances to the next same-startTime item when the first one is completed', async () => {
    const user = userEvent.setup()
    const sameTime: Itinerary = {
      id: SEED_ITINERARY_ID,
      title: '8月9日 秩父聖地巡礼ルート',
      date: '2026-08-09',
      items: [
        {
          id: 'item-a',
          startTime: '12:00',
          title: '同時刻の予定A',
          location: '長瀞',
          note: '',
          completed: false,
          critical: false,
        },
        {
          id: 'item-b',
          startTime: '12:00',
          title: '同時刻の予定B',
          location: '長瀞',
          note: '',
          completed: false,
          critical: false,
        },
      ],
    }
    const store = createMemoryItineraryStore([sameTime])
    renderApp({ store, search: '?now=2026-08-09T12:00' })
    await findTripHeading()

    expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('同時刻の予定A')
    expect(within(region(/^NEXT/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      '同時刻の予定B',
    )

    await user.click(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ }))

    await waitFor(() =>
      expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent(
        '同時刻の予定B',
      ),
    )
  })

  it('blocks a second completion while the first write is still in flight', async () => {
    const user = userEvent.setup()
    const { store } = renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    const originalPut = store.put
    let releaseWrite: () => void = () => {}
    store.put = (itinerary) =>
      new Promise<void>((resolve, reject) => {
        releaseWrite = () => originalPut(itinerary).then(resolve, reject)
      })

    await user.click(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ }))

    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled()
    }

    releaseWrite()
    await waitFor(() =>
      expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent('長瀞到着'),
    )
    expect(storedItinerary(store).items[1].completed).toBe(false)
  })

  it('shows the completion state of every item in the timeline as text', async () => {
    renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    const entries = within(region(/タイムライン/)).getAllByRole('listitem')
    expect(within(entries[0]).getByText('未完了')).toBeInTheDocument()
  })
})

describe('critical region', () => {
  it('shows no critical entries 31 minutes before the deadline', async () => {
    renderApp({ search: '?now=2026-08-09T16:14' })
    await findTripHeading()

    expect(screen.queryByRole('region', { name: /^CRITICAL/ })).not.toBeInTheDocument()
  })

  it('shows the critical entry from exactly 30 minutes before the deadline', async () => {
    renderApp({ search: '?now=2026-08-09T16:15' })
    await findTripHeading()

    const critical = within(region(/^CRITICAL/))
    expect(critical.getByRole('heading', { level: 3 })).toHaveTextContent('羊山公園を必ず出発')
    expect(critical.getByText('あと30分')).toBeInTheDocument()
  })

  it('shows the exact deadline state and the overdue state distinctly', async () => {
    const { unmount } = renderApp({ search: '?now=2026-08-09T16:45' })
    await findTripHeading()
    expect(within(region(/^CRITICAL/)).getByText('期限時刻です')).toBeInTheDocument()
    unmount()

    renderApp({ search: '?now=2026-08-09T16:50' })
    await findTripHeading()
    expect(within(region(/^CRITICAL/)).getByText('5分超過')).toBeInTheDocument()
    expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      'レンタカー受取',
    )
  })

  it('shows every active critical at once, deadline ascending, without hiding the later one', async () => {
    renderApp({ search: '?now=2026-08-09T19:45' })
    await findTripHeading()

    const entries = within(region(/^CRITICAL/)).getAllByRole('listitem')
    expect(entries).toHaveLength(2)
    expect(within(entries[0]).getByRole('heading', { level: 3 })).toHaveTextContent(
      '羊山公園を必ず出発',
    )
    expect(within(entries[0]).getByText('180分超過')).toBeInTheDocument()
    expect(within(entries[1]).getByRole('heading', { level: 3 })).toHaveTextContent('レンタカー返却')
    expect(within(entries[1]).getByText('あと15分')).toBeInTheDocument()
    expect(within(entries[1]).getByText(/期限 20:00/)).toBeInTheDocument()
  })

  it('removes only the completed critical entry and keeps the other one visible', async () => {
    const user = userEvent.setup()
    renderApp({ search: '?now=2026-08-09T19:45' })
    await findTripHeading()

    await user.click(
      within(region(/^CRITICAL/)).getByRole('button', { name: /完了にする.*羊山公園を必ず出発/ }),
    )

    await waitFor(() =>
      expect(within(region(/^CRITICAL/)).getAllByRole('listitem')).toHaveLength(1),
    )
    expect(within(region(/^CRITICAL/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      'レンタカー返却',
    )
  })
})

describe('all complete', () => {
  it('replaces NOW and NEXT with the completion state', async () => {
    const completed = loadSeedItinerary().items.reduce(
      (current, item) => withCompleted(current, item.id, true),
      loadSeedItinerary(),
    )
    const store = createMemoryItineraryStore([completed])
    renderApp({ store, search: '?now=2026-08-09T21:00' })
    await findTripHeading()

    expect(screen.getByRole('heading', { level: 2, name: 'TODAY COMPLETE' })).toBeInTheDocument()
    expect(screen.getByText('すべての予定が完了しました。')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /^NOW/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /^NEXT/ })).not.toBeInTheDocument()
  })
})

describe('failure states', () => {
  it('shows the read failure message and a reload control without touching stored data', async () => {
    const user = userEvent.setup()
    const existing = withCompleted(loadSeedItinerary(), 'item-001', true)
    const store = createMemoryItineraryStore([existing])
    store.readFailure = new Error('IndexedDB read failed')
    renderApp({ store, search: '?now=2026-08-09T13:00' })

    expect(await screen.findByText('旅程を読み込めませんでした。')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '再読み込み' })).toBeInTheDocument()
    expect(store.writes).toBe(0)
    expect(storedItinerary(store)).toEqual(existing)

    store.readFailure = null
    await user.click(screen.getByRole('button', { name: '再読み込み' }))
    expect(await findTripHeading()).toBeInTheDocument()
    expect(store.writes).toBe(0)
  })

  it('shows the read failure message when the stored record is invalid', async () => {
    const store = createMemoryItineraryStore([
      { id: SEED_ITINERARY_ID, title: '壊れた記録', date: '2026-08-09', items: 'broken' },
    ])
    renderApp({ store, search: '?now=2026-08-09T13:00' })

    expect(await screen.findByText('旅程を読み込めませんでした。')).toBeInTheDocument()
    expect(store.writes).toBe(0)
  })

  it('does not present a failed completion write as a success', async () => {
    const user = userEvent.setup()
    const { store } = renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()
    store.writeFailure = new Error('IndexedDB write failed')

    await user.click(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent('完了状態を保存できませんでした。')
    expect(within(region(/^NOW/)).getByRole('heading', { level: 3 })).toHaveTextContent(
      'レンタカー受取',
    )
    expect(storedItinerary(store).items[0].completed).toBe(false)

    const timelineEntries = within(region(/タイムライン/)).getAllByRole('listitem')
    expect(within(timelineEntries[0]).getByText('未完了')).toBeInTheDocument()
  })
})

describe('controls and structure', () => {
  it('uses real buttons for every completion control', async () => {
    renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
    for (const button of buttons) {
      expect(button.tagName).toBe('BUTTON')
      expect(button).toHaveAttribute('type', 'button')
    }
  })

  it('reaches a completion control by keyboard and activates it', async () => {
    const user = userEvent.setup()
    const { store } = renderApp({ search: '?now=2026-08-09T13:00' })
    await findTripHeading()

    await user.tab()
    expect(within(region(/^NOW/)).getByRole('button', { name: /完了にする/ })).toHaveFocus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(storedItinerary(store).items[0].completed).toBe(true))
  })

  it('orders the page as trip header, CRITICAL, NOW, NEXT, then timeline', async () => {
    renderApp({ search: '?now=2026-08-09T16:15' })
    await findTripHeading()

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent ?? '')
    expect(headings[0]).toMatch(/^CRITICAL/)
    expect(headings[1]).toMatch(/^NOW/)
    expect(headings[2]).toMatch(/^NEXT/)
    expect(headings[3]).toMatch(/タイムライン/)
  })
})
