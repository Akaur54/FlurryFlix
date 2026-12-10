import bodies from '../content/bodies.json'
import { getMeta } from './catalog'
import { plain, slugify } from './text'
import type { Article, Block } from './types'

/** Article bodies. Imported dynamically so the text is not in the first-load bundle. */
const all = bodies as Record<string, Block[]>

export function getArticle(slug: string): Article | undefined {
  const meta = getMeta(slug)
  const blocks = meta && all[meta.slug]
  return meta && blocks ? { ...meta, blocks } : undefined
}

export function blockText(b: Block): string {
  return b.t === 'li' ? b.x.join(' ') : b.x
}

export interface Heading {
  id: string
  text: string
  level: 2 | 3
}

/** Headings with unique ids, for the table of contents and anchor links. */
export function headings(a: Pick<Article, 'blocks'>): Heading[] {
  const seen = new Map<string, number>()
  const out: Heading[] = []
  for (const b of a.blocks) {
    if (b.t !== 'h2' && b.t !== 'h3') continue
    const base = slugify(b.x) || 'section'
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    out.push({ id: n ? `${base}-${n + 1}` : base, text: plain(b.x), level: b.t === 'h2' ? 2 : 3 })
  }
  return out
}

/** slug -> lower-cased plain body text, for full-text search. */
export const fullText: ReadonlyMap<string, string> = new Map(
  Object.entries(all).map(([slug, blocks]) => [slug, blocks.map((b) => plain(blockText(b))).join(' ').toLowerCase()]),
)

