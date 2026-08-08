import type { ScheduledItem } from '../domain/schedule'
import { delayMinutes } from '../domain/schedule'
import { delayText, formatTimeRange } from '../ui/format'
import { CompletionButton } from './CompletionButton'

type NowSectionProps = {
  entry: ScheduledItem | null
  nowMs: number
  saving: boolean
  onToggle: (itemId: string, completed: boolean) => void
}

/** NOW is the earliest started incomplete item; it is never skipped just because time passed. */
export function NowSection({ entry, nowMs, saving, onToggle }: NowSectionProps) {
  const delay = entry ? delayMinutes(entry, nowMs) : 0

  return (
    <section className="panel panel-now" aria-labelledby="now-heading">
      <h2 id="now-heading" className="panel-label">
        NOW <span className="panel-label-note">今の行動</span>
      </h2>
      {entry ? (
        <>
          <h3 className="entry-title">{entry.item.title}</h3>
          <p className="entry-meta">
            {formatTimeRange(entry.item.startTime, entry.item.endTime)}
            {delay > 0 ? <>・<strong className="delay">{delayText(delay)}</strong></> : null}
          </p>
          <p className="entry-meta">場所: {entry.item.location}</p>
          {entry.item.note ? <p className="entry-note">{entry.item.note}</p> : null}
          <CompletionButton item={entry.item} saving={saving} onToggle={onToggle} />
        </>
      ) : (
        <p className="entry-empty">進行中の予定はありません。</p>
      )}
    </section>
  )
}
