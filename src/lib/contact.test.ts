import { mailtoHref, validate } from './contact'

const ok = { name: 'Aman', email: 'a@b.co', topic: 'Correction', message: 'The xylitol section needs a source.' }

describe('contact', () => {
  it('accepts a valid form', () => expect(validate(ok)).toEqual({}))
  it('flags every bad field', () => {
    expect(Object.keys(validate({ name: ' ', email: 'nope', topic: 'x', message: 'short' })).sort()).toEqual(['email', 'message', 'name', 'topic'])
    expect(validate({ ...ok, message: 'x'.repeat(2001) }).message).toMatch(/under/)
  })
  it('builds an encoded mailto link', () => {
    const href = mailtoHref(ok, 'to@x.io')
    expect(href.startsWith('mailto:to@x.io?subject=')).toBe(true)
    const u = new URL(href)
    expect(u.searchParams.get('subject')).toBe('[FurryFlix] Correction: Aman')
    expect(u.searchParams.get('body')).toContain('Aman <a@b.co>')
  })
})
