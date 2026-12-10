import { dogFetch } from '../test/dogFetch'
import { breedFromUrl, breedImage, breedImages, breedName, cached, flattenBreeds, freshBreedImages, listBreeds } from './dogApi'

describe('names', () => {
  it('formats breed paths', () => {
    expect(breedName('pug')).toBe('Pug')
    expect(breedName('retriever/golden')).toBe('Golden Retriever')
    expect(breedName('germanshepherd')).toBe('German Shepherd')
    expect(breedName('frise/bichon')).toBe('Bichon Frise')
    expect(breedName('spaniel/cocker')).toBe('Cocker Spaniel')
    expect(breedName('german/shepherd')).toBe('German Shepherd')
    expect(breedName('australian/kelpie')).toBe('Australian Kelpie')
  })
  it('flattens and sorts the breed list', () => {
    expect(flattenBreeds({ retriever: ['golden'], akita: [] })).toEqual([
      { path: 'akita', name: 'Akita' },
      { path: 'retriever/golden', name: 'Golden Retriever' },
    ])
  })
  it('reads the breed from a photo url', () => {
    expect(breedFromUrl('https://images.dog.ceo/breeds/retriever-golden/n1.jpg')).toBe('retriever/golden')
    expect(breedFromUrl('https://x.io/a.jpg')).toBeNull()
  })
})

describe('requests', () => {
  it('de-duplicates concurrent requests and caches for the session', async () => {
    const f = vi.fn(dogFetch())
    const [a, b] = await Promise.all([breedImage('pug', f), breedImage('pug', f)])
    expect(a).toBe(b)
    expect(f).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem('ffx-dog:/breed/pug/images/random')).toContain('pug')
  })
  it('serves from sessionStorage without fetching', async () => {
    sessionStorage.setItem('ffx-dog:/x', JSON.stringify('cached'))
    const f = vi.fn()
    await expect(cached('/x', f)).resolves.toBe('cached')
    expect(f).not.toHaveBeenCalled()
  })
  it('lists breeds', async () => {
    const list = await listBreeds(dogFetch())
    expect(list.map((b) => b.path)).toContain('retriever/golden')
  })
  it('fetches galleries, fresh ones bypassing the cache', async () => {
    const f = vi.fn(dogFetch())
    expect(await breedImages('husky', 3, f)).toHaveLength(3)
    await freshBreedImages('husky', 3, f)
    await freshBreedImages('husky', 3, f)
    expect(f).toHaveBeenCalledTimes(3)
  })
  it('rejects on HTTP errors and API errors, and retries later', async () => {
    await expect(breedImage('pug', dogFetch({ fail: true }))).rejects.toThrow(/500/)
    const apiErr = async () => new Response(JSON.stringify({ status: 'error', message: 'Breed not found' }))
    await expect(breedImage('nope', apiErr)).rejects.toThrow(/error/)
    await expect(breedImage('pug', dogFetch())).resolves.toContain('pug')
  })
})
