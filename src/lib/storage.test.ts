import { readJSON, writeJSON } from './storage'

const broken = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('quota') } } as unknown as Storage

describe('storage', () => {
  it('round-trips JSON', () => {
    expect(writeJSON('k', { a: 1 })).toBe(true)
    expect(readJSON('k', null)).toEqual({ a: 1 })
  })
  it('falls back on missing, corrupt or unavailable storage', () => {
    expect(readJSON('none', 7)).toBe(7)
    localStorage.setItem('bad', '{not json')
    expect(readJSON('bad', 'fb')).toBe('fb')
    expect(readJSON('k', 'fb', broken)).toBe('fb')
    expect(writeJSON('k', 1, broken)).toBe(false)
  })
})
