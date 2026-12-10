import { useDeferredValue } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard'
import { Search } from '../components/Icons'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAsync } from '../hooks/useAsync'
import { categoryCounts, searchArticles } from '../lib/catalog'
import { CATEGORIES, type Category } from '../lib/types'

const ALL = ['All', ...CATEGORIES] as const

export default function Articles() {
  useDocumentTitle('Articles')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const raw = params.get('category')
  const category: Category | 'All' = (CATEGORIES as readonly string[]).includes(raw ?? '') ? (raw as Category) : 'All'
  const dq = useDeferredValue(q)
  // titles and excerpts are searchable at once; full text joins when the article bodies arrive
  const lib = useAsync(() => import('../lib/library'), 'library')
  const results = searchArticles({ q: dq, category }, lib.status === 'ready' ? lib.data.fullText : undefined)
  const counts = categoryCounts()

  const update = (next: { q?: string; category?: string }) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === 'All') p.delete(k)
      else p.set(k, v)
    }
    setParams(p, { replace: true })
  }

  return (
    <div className="wrap page">
      <header className="page__head">
        <h1>Articles</h1>
        <p className="lede">Guides on training, health, grooming and life with a dog.</p>
      </header>

      <div className="filters">
        <div className="search">
          <Search />
          <label htmlFor="q" className="sr-only">Search articles</label>
          <input id="q" type="search" placeholder="Search titles and full text" value={q} onChange={(e) => update({ q: e.target.value })} />
        </div>
        <div className="chips" role="group" aria-label="Filter by topic">
          {ALL.map((c) => (
            <button key={c} type="button" className={`chip-btn ${category === c ? 'is-on' : ''}`} aria-pressed={category === c} onClick={() => update({ category: c })}>
              {c} <span className="chip-btn__n">{counts[c] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="results" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? 'article' : 'articles'}
        {q && <> for “{q}”</>}
        {category !== 'All' && <> in {category}</>}
      </p>

      {results.length ? (
        <div className="grid">
          {results.map((a) => <ArticleCard key={a.slug} a={a} />)}
        </div>
      ) : (
        <div className="empty">
          <h2>No matches</h2>
          <p className="muted">Try a shorter search or another topic.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}
    </div>
  )
}
