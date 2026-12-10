import catalog from '../content/catalog.json'
import type { ArticleMeta, BreedProfile, Category } from './types'

/** Small, always-loaded metadata. Bodies live in ./library and load on demand. */
export const WPM = 220

export const articles: ArticleMeta[] = (catalog.articles as ArticleMeta[]).slice().sort((a, b) => b.date.localeCompare(a.date))
export const breedProfiles: BreedProfile[] = catalog.breeds
export const totalWords = articles.reduce((n, a) => n + a.words, 0)

const bySlug = new Map(articles.map((a) => [a.slug, a]))
const byLegacy = new Map(articles.map((a) => [a.legacy.toLowerCase(), a]))

/** Looks up by slug, or by a v1 component name such as "blog3" or "Vet". */
export function getMeta(slug: string): ArticleMeta | undefined {
  return bySlug.get(slug) ?? byLegacy.get(slug.toLowerCase())
}

export function readingMinutes(a: Pick<ArticleMeta, 'words'>): number {
  return Math.max(1, Math.round(a.words / WPM))
}

/** Same category first, then the most recent of the rest. */
export function related(a: ArticleMeta, n = 3): ArticleMeta[] {
  const others = articles.filter((x) => x.slug !== a.slug)
  return [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, n)
}

export function categoryCounts(): Record<string, number> {
  const c: Record<string, number> = { All: articles.length }
  for (const a of articles) c[a.category] = (c[a.category] ?? 0) + 1
  return c
}

export interface Query {
  q?: string
  category?: Category | 'All'
}

/**
 * Every term must appear in the article. Title hits outrank excerpt hits, which outrank body hits.
 * `fullText` (slug -> lower-cased body) is optional: without it, only titles, excerpts and topics are searched.
 */
export function searchArticles({ q = '', category = 'All' }: Query, fullText?: ReadonlyMap<string, string>): ArticleMeta[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  const pool = category === 'All' ? articles : articles.filter((a) => a.category === category)
  if (!terms.length) return pool
  const scored: { a: ArticleMeta; score: number }[] = []
  for (const a of pool) {
    const title = a.title.toLowerCase()
    const head = `${title} ${a.excerpt.toLowerCase()} ${a.category.toLowerCase()}`
    const body = fullText?.get(a.slug) ?? ''
    if (!terms.every((t) => head.includes(t) || body.includes(t))) continue
    const score = terms.reduce((s, t) => s + (title.includes(t) ? 10 : 0) + (head.includes(t) ? 3 : 0) + (body.includes(t) ? 1 : 0), 0)
    scored.push({ a, score })
  }
  return scored.sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date)).map((x) => x.a)
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
