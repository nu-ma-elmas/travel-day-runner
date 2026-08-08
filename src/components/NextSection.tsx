import type { ScheduledItem } from '../domain/schedule'
import { minutesUntil } from '../domain/time'
import { formatTimeRange, startsInText } from '../ui/format'

type NextSectionProps = {
  entry: ScheduledItem | null
  nowMs: number
}

/** NEXT is the first incomplete item after NOW, or the first incomplete item before the trip. */
export function NextSection({ entry, nowMs }: NextSectionProps) {
  const startsIn = entry ? minutesUntil(entry.startMs, nowMs) : 0

  return (
    <section className="panel panel-next" aria-labelledby="next-heading">
      <h2 id="next-heading" className="panel-label">
        NEXT <span className="panel-label-note">次の行動</span>
      </h2>
      {entry ? (
        <>
          <h3 className="entry-title">{entry.item.title}</h3>
          <p className="entry-meta">
            {formatTimeRange(entry.item.startTime, entry.item.endTime)}
            {startsIn > 0 ? <>・{startsInText(startsIn)}</> : null}
          </p>
          <p className="entry-meta">場所: {entry.item.location}</p>
        </>
      ) : (
        <p className="entry-empty">次の予定はありません。</p>
      )}
    </section>
  )
}
