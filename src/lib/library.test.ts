import { blockText, getArticle, headings } from './library'

describe('library', () => {
  it('joins metadata and body', () => {
    const a = getArticle('blog5')!
    expect(a.blocks.length).toBeGreaterThan(20)
    expect(a.slug).not.toBe('blog5')
    expect(getArticle('missing')).toBeUndefined()
  })
  it('builds unique heading ids, even for repeated headings', () => {
    const h = headings({ blocks: [{ t: 'h2', x: 'Questions to ask' }, { t: 'p', x: 'x' }, { t: 'h3', x: 'Questions to ask' }, { t: 'h3', x: '!!' }] })
    expect(h.map((x) => x.id)).toEqual(['questions-to-ask', 'questions-to-ask-2', 'section'])
    expect(h.map((x) => x.level)).toEqual([2, 3, 3])
  })
  it('real articles have unique heading ids', () => {
    const ids = headings(getArticle('vet')!).map((h) => h.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('blockText flattens list items', () => {
    expect(blockText({ t: 'li', o: false, x: ['a', 'b'] })).toBe('a b')
  })
})
