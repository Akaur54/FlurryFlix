import { useCallback, useSyncExternalStore } from 'react'
import { readJSON, writeJSON } from '../lib/storage'

export const BOOKMARKS_KEY = 'ffx-bookmarks'
const listeners = new Set<() => void>()
let cache: string[] | null = null

function read(): string[] {
  if (cache === null) {
    const v = readJSON<unknown>(BOOKMARKS_KEY, [])
    cache = Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []
  }
  return cache
}

function set(next: string[]) {
  cache = next
  writeJSON(BOOKMARKS_KEY, next)
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === BOOKMARKS_KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

/** Saved articles, shared across components and tabs. */
export function useBookmarks() {
  const saved = useSyncExternalStore(subscribe, read, read)
  const toggle = useCallback((slug: string) => {
    const cur = read()
    set(cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur])
  }, [])
  const clear = useCallback(() => set([]), [])
  const has = useCallback((slug: string) => saved.includes(slug), [saved])
  return { saved, toggle, clear, has }
}

export function _resetBookmarks() {
  cache = null
}
