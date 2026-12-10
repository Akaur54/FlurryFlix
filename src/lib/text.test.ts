import { parseInline, plain, safeHref, slugify, wordCount } from './text'

describe('parseInline', () => {
  it('splits bold, italic and links', () => {
    expect(parseInline('a **b** *c* [d](https://x.io) e')).toEqual([
      { k: 'text', v: 'a ' },
      { k: 'b', v: 'b' },
      { k: 'text', v: ' ' },
      { k: 'i', v: 'c' },
      { k: 'text', v: ' ' },
      { k: 'a', v: 'd', href: 'https://x.io' },
      { k: 'text', v: ' e' },
    ])
  })
  it('returns plain text untouched', () => {
    expect(parseInline('hello')).toEqual([{ k: 'text', v: 'hello' }])
    expect(parseInline('')).toEqual([])
  })
})

describe('helpers', () => {
  it('plain strips markup', () => expect(plain('**Hi** [there](https://a.b)')).toBe('Hi there'))
  it('slugify makes url-safe ids', () => {
    expect(slugify('Grapes & Raisins')).toBe('grapes-raisins')
    expect(slugify('  Café **Crème** ')).toBe('cafe-creme')
    expect(slugify('!!!')).toBe('')
  })
  it('wordCount counts words, not markup', () => {
    expect(wordCount("**Don't** feed [grapes](https://x.y) to dogs")).toBe(5)
    expect(wordCount('')).toBe(0)
  })
  it('safeHref allows only http(s) and mailto', () => {
    expect(safeHref('https://avma.org')).toBe('https://avma.org')
    expect(safeHref('mailto:a@b.co')).toBe('mailto:a@b.co')
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('/relative')).toBeNull()
  })
})
