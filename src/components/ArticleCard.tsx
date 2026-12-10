import { Link } from 'react-router-dom'
import type { ArticleMeta } from '../lib/types'
import { formatDate, readingMinutes } from '../lib/catalog'
import { DogPhoto } from './DogPhoto'
import { BookmarkButton } from './BookmarkButton'

export function ArticleCard({ a, feature = false }: { a: ArticleMeta; feature?: boolean }) {
  return (
    <article className={`card ${feature ? 'card--feature' : ''}`}>
      <DogPhoto breed={a.breed} alt="" className="card__photo" eager={feature} />
      <div className="card__body">
        <div className="meta">
          <span className="chip">{a.category}</span>
          <span>{readingMinutes(a)} min read</span>
        </div>
        <h3 className="card__title">
          <Link to={`/articles/${a.slug}`} className="stretch">
            {a.title}
          </Link>
        </h3>
        <p className="card__excerpt">{a.excerpt}</p>
        <div className="card__foot">
          <time dateTime={a.date}>{formatDate(a.date)}</time>
          <BookmarkButton slug={a.slug} title={a.title} compact />
        </div>
      </div>
    </article>
  )
}
