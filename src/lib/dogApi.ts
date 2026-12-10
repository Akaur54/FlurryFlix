import { readJSON, writeJSON } from './storage'

/** Free, keyless API with ~20k openly licensed photos: https://dog.ceo/dog-api */
export const API = 'https://dog.ceo/api'

export type BreedList = Record<string, string[]>

export interface BreedEntry {
  /** API path, e.g. "retriever/golden" */
  path: string
  /** Display name, e.g. "Golden Retriever" */
  name: string
}

const cap = (s: string) => s.replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase())

/** API keys that are several words run together. */
const JOINED: Record<string, string> = {
  germanshepherd: 'German Shepherd',
  shihtzu: 'Shih Tzu',
  stbernard: 'St. Bernard',
  mexicanhairless: 'Mexican Hairless',
  cotondetulear: 'Coton de Tulear',
  lhasa: 'Lhasa Apso',
  frise: 'Frise',
}

/** Sub-breeds whose name reads main-first, e.g. german/shepherd is "German Shepherd". */
const MAIN_FIRST = new Set(['german', 'australian', 'english', 'french', 'irish', 'scottish', 'welsh', 'swiss', 'japanese', 'indian'])

export function breedName(path: string): string {
  const [main, sub] = path.split('/')
  if (sub && MAIN_FIRST.has(main)) return cap(`${main} ${sub}`)
  const m = JOINED[main] ?? cap(main)
  return sub ? `${cap(sub)} ${m}` : m
}

export function flattenBreeds(list: BreedList): BreedEntry[] {
  return Object.entries(list)
    .flatMap(([main, subs]) => (subs.length ? subs.map((s) => `${main}/${s}`) : [main]))
    .map((path) => ({ path, name: breedName(path) }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Breed inferred from a photo URL: .../breeds/retriever-golden/n02099601_1.jpg -> retriever/golden */
export function breedFromUrl(url: string): string | null {
  const m = url.match(/\/breeds\/([^/]+)\//)
  return m ? m[1].replace('-', '/') : null
}

interface ApiResponse<T> {
  status: 'success' | 'error'
  message: T
}

const memo = new Map<string, Promise<unknown>>()

async function get<T>(path: string, fetcher: typeof fetch = (...a) => fetch(...a)): Promise<T> {
  const res = await fetcher(`${API}${path}`)
  if (!res.ok) throw new Error(`Dog API ${res.status} for ${path}`)
  const body = (await res.json()) as ApiResponse<T>
  if (body.status !== 'success') throw new Error(`Dog API error for ${path}`)
  return body.message
}

/** Requests are de-duplicated in memory and cached for the session. */
export function cached<T>(path: string, fetcher?: typeof fetch): Promise<T> {
  const key = `ffx-dog:${path}`
  const hit = readJSON<T | null>(key, null, globalThis.sessionStorage)
  if (hit !== null) return Promise.resolve(hit)
  if (!memo.has(path)) {
    const p = get<T>(path, fetcher).then(
      (v) => {
        writeJSON(key, v, globalThis.sessionStorage)
        return v
      },
      (e) => {
        memo.delete(path)
        throw e
      },
    )
    memo.set(path, p)
  }
  return memo.get(path) as Promise<T>
}

export const listBreeds = (f?: typeof fetch) => cached<BreedList>('/breeds/list/all', f).then(flattenBreeds)
export const breedImage = (path: string, f?: typeof fetch) => cached<string>(`/breed/${path}/images/random`, f)
export const breedImages = (path: string, n: number, f?: typeof fetch) => cached<string[]>(`/breed/${path}/images/random/${n}`, f)

export const freshBreedImages = (path: string, n: number, f?: typeof fetch) => get<string[]>(`/breed/${path}/images/random/${n}`, f)

export function _resetDogApiCache() {
  memo.clear()
}
