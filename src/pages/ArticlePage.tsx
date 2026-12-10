import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArticleBody } from '../components/ArticleBody'
import { ArticleCard } from '../components/ArticleCard'
import { BookmarkButton } from '../components/BookmarkButton'
import { DogPhoto } from '../components/DogPhoto'
import { Clock } from '../components/Icons'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAsync } from '../hooks/useAsync'
import { formatDate, getMeta, readingMinutes, related } from '../lib/catalog'
import { breedName } from '../lib/dogApi'
import NotFound from './NotFound'

function useReadingProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setP(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return p
}

export default function ArticlePage() {
  const { slug = '' } = useParams()
  const a = getMeta(slug)
  useDocumentTitle(a?.title ?? 'Not found')
  const lib = useAsync(() => import('../lib/library'), 'library')
  const progress = useReadingProgress()
  const [copied, setCopied] = useState(false)

  if (!a) return <NotFound />
  if (a.slug !== slug) return <Navigate to={`/articles/${a.slug}`} replace />

  const full = lib.status === 'ready' ? lib.data.getArticle(a.slug) : undefined
  const toc = full && lib.status === 'ready' ? lib.data.headings(full) : []
  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <article className="wrap article">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/articles">Articles</Link> <span aria-hidden="true">/</span>{' '}
          <Link to={`/articles?category=${encodeURIComponent(a.category)}`}>{a.category}</Link>
        </nav>
        <div className="article__top">
          <header className="article__head">
            <h1>{a.title}</h1>
            <div className="meta meta--lg">
              <span className="chip">{a.category}</span>
              <time dateTime={a.date}>{formatDate(a.date)}</time>
              <span><Clock width={16} height={16} /> {readingMinutes(a)} min read</span>
            </div>
            <div className="article__actions">
              <BookmarkButton slug={a.slug} title={a.title} />
              <button type="button" className="btn btn--ghost btn--sm" onClick={share}>{copied ? 'Link copied' : 'Copy link'}</button>
            </div>
          </header>
          <figure className="article__hero">
            <DogPhoto breed={a.breed} eager alt={`A ${breedName(a.breed)}`} />
            <figcaption className="muted">{breedName(a.breed)} · Dog CEO API</figcaption>
          </figure>
        </div>
        <div className="article__layout">
          {toc.length > 2 && (
            <aside className="toc" aria-label="On this page">
              <h2 className="toc__h">On this page</h2>
              <ol>
                {toc.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'toc__sub' : undefined}>
                    <a href={`#${h.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </aside>
          )}
          {full ? (
            <ArticleBody a={full} />
          ) : lib.status === 'error' ? (
            <p className="notice" role="alert">This article couldn’t load. Check your connection and refresh.</p>
          ) : (
            <div className="prose" aria-busy="true"><p className="muted">Loading article…</p></div>
          )}
        </div>
      </article>
      <section className="wrap section" aria-labelledby="rel-h">
        <div className="section__head"><h2 id="rel-h">Keep reading</h2></div>
        <div className="grid">
          {related(a).map((r) => <ArticleCard key={r.slug} a={r} />)}
        </div>
      </section>
    </>
  )
}
