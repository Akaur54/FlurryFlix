import bodies from '../content/bodies.json'
import { articles, breedProfiles, categoryCounts, formatDate, getMeta, readingMinutes, related, searchArticles, totalWords } from './catalog'
import { fullText } from './library'
import { CATEGORIES } from './types'

describe('content integrity', () => {
  it('has 16 articles, each with a body and a unique slug', () => {
    expect(articles).toHaveLength(16)
    expect(new Set(articles.map((a) => a.slug)).size).toBe(16)
    for (const a of articles) expect((bodies as Record<string, unknown>)[a.slug]).toBeDefined()
  })
  it('uses valid dates and known categories', () => {
    for (const a of articles) {
      expect(a.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(new Date(a.date + 'T00:00:00Z').toISOString().slice(0, 10)).toBe(a.date)
      expect(CATEGORIES).toContain(a.category)
      expect(a.title.length).toBeGreaterThan(10)
      expect(a.excerpt.length).toBeGreaterThan(20)
    }
  })
  it('contains no leftover JSX or code from v1', () => {
    for (const [slug, text] of fullText) {
      expect(text, slug).not.toMatch(/classname=|return \(|<\/?[a-z]+[ >]|```|export default/)
    }
  })
  it('is sorted newest first and totals the word counts', () => {
    const dates = articles.map((a) => a.date)
    expect(dates).toEqual([...dates].sort().reverse())
    expect(totalWords).toBe(articles.reduce((n, a) => n + a.words, 0))
    expect(totalWords).toBeGreaterThan(10000)
  })
  it('keeps the 10 breed profiles', () => {
    expect(breedProfiles).toHaveLength(10)
  })
})

describe('getMeta', () => {
  it('finds by slug and by v1 component name, case-insensitively', () => {
    const a = articles[0]
    expect(getMeta(a.slug)).toBe(a)
    expect(getMeta('blog5')?.title).toMatch(/Toxic/)
    expect(getMeta('READMORE1')).toBeDefined()
    expect(getMeta('Vet')?.title).toMatch(/Vet/)
    expect(getMeta('nope')).toBeUndefined()
  })
})

describe('searchArticles', () => {
  it('returns everything for an empty query', () => {
    expect(searchArticles({})).toHaveLength(16)
  })
  it('filters by category', () => {
    const r = searchArticles({ category: 'Training' })
    expect(r.length).toBe(categoryCounts().Training)
    expect(r.every((a) => a.category === 'Training')).toBe(true)
  })
  it('ranks title matches first', () => {
    const r = searchArticles({ q: 'leash' })
    expect(r[0].title.toLowerCase()).toContain('leash')
  })
  it('requires every term', () => {
    expect(searchArticles({ q: 'gps collar' }).every((a) => /gps/i.test(a.title + a.excerpt))).toBe(true)
    expect(searchArticles({ q: 'zzzz' })).toEqual([])
  })
  it('searches body text only when full text is supplied', () => {
    expect(searchArticles({ q: 'xylitol' })).toEqual([])
    const hits = searchArticles({ q: 'xylitol' }, fullText)
    expect(hits.map((a) => a.legacy)).toContain('blog5')
  })
})

describe('helpers', () => {
  it('readingMinutes is at least 1 and rounds at 220 wpm', () => {
    expect(readingMinutes({ words: 10 })).toBe(1)
    expect(readingMinutes({ words: 1100 })).toBe(5)
  })
  it('related prefers the same category and excludes itself', () => {
    const a = getMeta('blog2')!
    const r = related(a)
    expect(r).toHaveLength(3)
    expect(r).not.toContain(a)
    expect(r[0].category).toBe(a.category)
  })
  it('categoryCounts adds up', () => {
    const c = categoryCounts()
    expect(CATEGORIES.reduce((n, k) => n + (c[k] ?? 0), 0)).toBe(c.All)
  })
  it('formatDate is timezone-safe', () => {
    expect(formatDate('2023-04-30')).toMatch(/30 Apr 2023/)
  })
})
