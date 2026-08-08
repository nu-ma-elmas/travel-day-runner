import type { ScheduledItem } from '../domain/schedule'
import { formatTimeRange } from '../ui/format'
import { CompletionButton } from './CompletionButton'

type TimelineSectionProps = {
  entries: ScheduledItem[]
  nowItemId: string | null
  nextItemId: string | null
  criticalItemIds: string[]
  saving: boolean
  onToggle: (itemId: string, completed: boolean) => void
}

/** The full day in schedule order. Roles and completion are stated in text, not by color alone. */
export function TimelineSection({
  entries,
  nowItemId,
  nextItemId,
  criticalItemIds,
  saving,
  onToggle,
}: TimelineSectionProps) {
  return (
    <section className="panel panel-timeline" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading" className="panel-label">
        タイムライン
      </h2>
      <ol className="timeline-list">
        {entries.map((entry) => {
          const roles = [
            entry.item.id === nowItemId ? 'NOW' : null,
            entry.item.id === nextItemId ? 'NEXT' : null,
            criticalItemIds.includes(entry.item.id) ? 'CRITICAL' : null,
          ].filter((role): role is string => role !== null)

          return (
            <li key={entry.item.id} className="timeline-entry">
              <p className="entry-meta">
                {formatTimeRange(entry.item.startTime, entry.item.endTime)}
                {roles.map((role) => (
                  <span key={role} className="role-badge">
                    {role}
                  </span>
                ))}
              </p>
              <h3 className="entry-title timeline-title">{entry.item.title}</h3>
              <p className="entry-meta">場所: {entry.item.location}</p>
              <p className="entry-meta">
                状態: <strong>{entry.item.completed ? '完了' : '未完了'}</strong>
              </p>
              <CompletionButton item={entry.item} saving={saving} onToggle={onToggle} />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
