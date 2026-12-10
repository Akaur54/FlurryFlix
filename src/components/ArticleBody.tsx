import type { ReactNode } from 'react'
import type { Article, Block } from '../lib/types'
import { headings } from '../lib/library'
import { RichText } from './RichText'

/** Renders article blocks; consecutive list items are grouped into one <ul>/<ol>. */
export function ArticleBody({ a }: { a: Article }) {
  const ids = headings(a).map((h) => h.id)
  let hi = 0
  const out: ReactNode[] = []
  let list: { o: boolean; items: Extract<Block, { t: 'li' }>[] } | null = null
  const flush = () => {
    if (!list) return
    const L = list.o ? 'ol' : 'ul'
    out.push(
      <L key={`l${out.length}`}>
        {list.items.map((li, i) => (
          <li key={i}>
            {li.x.map((part, j) => (
              <span key={j} className={j === 0 && li.x.length > 1 ? 'li-lead' : undefined}>
                <RichText src={part} />
                {j < li.x.length - 1 ? ' ' : ''}
              </span>
            ))}
          </li>
        ))}
      </L>,
    )
    list = null
  }
  a.blocks.forEach((b, i) => {
    if (b.t === 'li') {
      if (list && list.o !== b.o) flush()
      list ??= { o: b.o, items: [] }
      list.items.push(b)
      return
    }
    flush()
    if (b.t === 'p') out.push(<p key={i}><RichText src={b.x} /></p>)
    else {
      const H = b.t
      const id = ids[hi++]
      out.push(
        <H key={i} id={id}>
          <RichText src={b.x} />
        </H>,
      )
    }
  })
  flush()
  return <div className="prose">{out}</div>
}
