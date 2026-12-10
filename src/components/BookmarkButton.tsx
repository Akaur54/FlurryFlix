import { useBookmarks } from '../hooks/useBookmarks'
import { Bookmark } from './Icons'

export function BookmarkButton({ slug, title, compact = false }: { slug: string; title: string; compact?: boolean }) {
  const { has, toggle } = useBookmarks()
  const on = has(slug)
  return (
    <button
      type="button"
      className={`btn-save ${on ? 'is-on' : ''} ${compact ? 'btn-save--compact' : ''}`}
      aria-pressed={on}
      aria-label={on ? `Remove "${title}" from saved` : `Save "${title}"`}
      onClick={() => toggle(slug)}
    >
      <Bookmark filled={on} width={18} height={18} />
      {!compact && <span>{on ? 'Saved' : 'Save'}</span>}
    </button>
  )
}
