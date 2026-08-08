import type { ScheduledItem } from '../domain/schedule'
import { criticalStatus } from '../domain/schedule'
import { criticalStatusText } from '../ui/format'
import { CompletionButton } from './CompletionButton'

type CriticalSectionProps = {
  entries: ScheduledItem[]
  nowMs: number
  saving: boolean
  onToggle: (itemId: string, completed: boolean) => void
}

/** Every Active Critical, deadline ascending. An overdue entry never hides a later one. */
export function CriticalSection({ entries, nowMs, saving, onToggle }: CriticalSectionProps) {
  if (entries.length === 0) return null

  return (
    <section className="panel panel-critical" aria-labelledby="critical-heading">
      <h2 id="critical-heading" className="panel-label">
        CRITICAL <span className="panel-label-note">絶対に守る期限</span>
      </h2>
      <ul className="panel-list">
        {entries.map((entry) => {
          const status = criticalStatus(entry.criticalDeadlineMs, nowMs)
          const deadline = entry.item.criticalTime ?? entry.item.startTime
          return (
            <li key={entry.item.id} className="critical-entry">
              <h3 className="entry-title">{entry.item.title}</h3>
              <p className="entry-meta">
                期限 {deadline}・<strong className="critical-status">{criticalStatusText(status)}</strong>
              </p>
              <p className="entry-meta">場所: {entry.item.location}</p>
              {entry.item.note ? <p className="entry-note">{entry.item.note}</p> : null}
              <CompletionButton item={entry.item} saving={saving} onToggle={onToggle} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
