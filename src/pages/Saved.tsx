import { Link } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard'
import { useBookmarks } from '../hooks/useBookmarks'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getMeta } from '../lib/catalog'
import type { ArticleMeta } from '../lib/types'

export default function Saved() {
  useDocumentTitle('Saved')
  const { saved, clear } = useBookmarks()
  const list = saved.map((s) => getMeta(s)).filter((a): a is ArticleMeta => !!a)
  return (
    <div className="wrap page">
      <header className="page__head page__head--row">
        <div>
          <h1>Saved</h1>
          <p className="lede">Articles you bookmarked on this device.</p>
        </div>
        {list.length > 0 && <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>Clear all</button>}
      </header>
      {list.length ? (
        <div className="grid">{list.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
      ) : (
        <div className="empty">
          <h2>Nothing saved yet</h2>
          <p className="muted">Tap the bookmark on any article to keep it here.</p>
          <Link to="/articles" className="btn">Browse articles</Link>
        </div>
      )}
    </div>
  )
}
