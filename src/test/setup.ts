import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { _resetDogApiCache } from '../lib/dogApi'
import { _resetBookmarks } from '../hooks/useBookmarks'
import { dogFetch } from './dogFetch'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(dogFetch()))
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  _resetDogApiCache()
  _resetBookmarks()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  delete document.documentElement.dataset.theme
})

// jsdom has no matchMedia / scrollTo / IntersectionObserver
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }),
})
window.scrollTo = () => {}
Element.prototype.scrollIntoView = function () {}

/** Records observed elements so tests can scroll them "into view". */
export const observers: MockIO[] = []
export class MockIO {
  els: Element[] = []
  constructor(public cb: IntersectionObserverCallback) { observers.push(this) }
  observe(el: Element) { this.els.push(el) }
  unobserve() {}
  disconnect() { this.els = [] }
  takeRecords() { return [] }
  root = null
  rootMargin = ''
  thresholds = []
  fire() { this.cb(this.els.map((target) => ({ isIntersecting: true, target }) as IntersectionObserverEntry), this as unknown as IntersectionObserver) }
}
;(window as unknown as { IntersectionObserver: typeof MockIO }).IntersectionObserver = MockIO
