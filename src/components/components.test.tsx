import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from './ErrorBoundary'
import { RichText } from './RichText'
import { ArticleBody } from './ArticleBody'
import { renderHook, act } from '@testing-library/react'
import { useBookmarks } from '../hooks/useBookmarks'
import { useAsync } from '../hooks/useAsync'
import { useTheme } from '../hooks/useTheme'
import type { Article } from '../lib/types'

describe('RichText', () => {
  it('renders safe links and drops unsafe ones', () => {
    render(<p><RichText src="**b** [ok](https://avma.org) [bad](javascript:alert(1))" /></p>)
    expect(screen.getByText('b').tagName).toBe('STRONG')
    expect(screen.getByRole('link', { name: 'ok' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull()
  })
})

describe('ArticleBody', () => {
  it('groups list items into ul/ol and ids headings', () => {
    const a = { blocks: [
      { t: 'h2', x: 'Intro' },
      { t: 'li', o: false, x: ['one'] },
      { t: 'li', o: false, x: ['**Lead**', 'rest'] },
      { t: 'li', o: true, x: ['first'] },
      { t: 'p', x: 'end' },
    ] } as unknown as Article
    const { container } = render(<ArticleBody a={a} />)
    expect(container.querySelectorAll('ul > li')).toHaveLength(2)
    expect(container.querySelectorAll('ol > li')).toHaveLength(1)
    expect(container.querySelector('h2')).toHaveAttribute('id', 'intro')
    expect(container.querySelector('.li-lead')).toHaveTextContent('Lead')
  })
})

describe('ErrorBoundary', () => {
  it('shows a recovery screen', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Boom = () => { throw new Error('x') }
    render(<ErrorBoundary><Boom /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i)
  })
})

describe('hooks', () => {
  it('useBookmarks syncs across hook instances and tabs', () => {
    const a = renderHook(() => useBookmarks())
    const b = renderHook(() => useBookmarks())
    act(() => a.result.current.toggle('x'))
    expect(b.result.current.saved).toEqual(['x'])
    act(() => a.result.current.toggle('x'))
    expect(b.result.current.has('x')).toBe(false)
    act(() => {
      localStorage.setItem('ffx-bookmarks', JSON.stringify(['from-other-tab', 3]))
      window.dispatchEvent(new StorageEvent('storage', { key: 'ffx-bookmarks' }))
    })
    expect(b.result.current.saved).toEqual(['from-other-tab'])
  })
  it('useAsync reports errors', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject('nope'), 'k'))
    await vi.waitFor(() => expect(result.current.status).toBe('error'))
  })
  it('useTheme reads a stored preference', () => {
    localStorage.setItem('ffx-theme', 'dark')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
