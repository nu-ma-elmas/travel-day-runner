import type { ItineraryItem } from '../domain/itinerary'

type CompletionButtonProps = {
  item: ItineraryItem
  /** True while any completion write is in flight; blocks a second write from racing the first. */
  saving: boolean
  onToggle: (itemId: string, completed: boolean) => void
}

/**
 * The only completion control. It is a real button so it stays keyboard operable, and its
 * accessible name always names the item it acts on.
 */
export function CompletionButton({ item, saving, onToggle }: CompletionButtonProps) {
  const label = item.completed ? '未完了に戻す' : '完了にする'
  return (
    <button
      type="button"
      className="completion-button"
      disabled={saving}
      onClick={() => onToggle(item.id, !item.completed)}
    >
      {label}
      <span className="visually-hidden">（{item.title}）</span>
    </button>
  )
}
