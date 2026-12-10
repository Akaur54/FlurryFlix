import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { currentLocation, renderAt } from '../test/render'
import { dogFetch } from '../test/dogFetch'
import { observers } from '../test/setup'
import Contact from './Contact'
import { getMeta } from '../lib/catalog'

describe('home', () => {
  it('shows the hero, topics and latest articles', async () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /better days/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /training.*guides/i })).toHaveAttribute('href', '/articles?category=Training')
    expect(screen.getAllByRole('article').length).toBeGreaterThanOrEqual(5)
    expect(document.title).toMatch(/^FurryFlix/)
  })
  it('hero search goes to results', async () => {
    renderAt('/')
    await userEvent.type(screen.getByLabelText(/search articles/i), 'grooming jobs{enter}')
    expect(await screen.findByRole('heading', { name: 'Articles' })).toBeInTheDocument()
    expect(currentLocation).toBe('/articles?q=grooming%20jobs')
  })
})

describe('articles', () => {
  it('filters by topic and search, and shows an empty state', async () => {
    renderAt('/articles')
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('16 articles')
    await userEvent.click(screen.getByRole('button', { name: /^grooming/i }))
    expect(status).toHaveTextContent(/2 articles in Grooming/)
    expect(screen.getByRole('button', { name: /^grooming/i })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.type(screen.getByLabelText(/search articles/i), 'qwerty')
    expect(await screen.findByText(/no matches/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(status).toHaveTextContent('16 articles')
  })
  it('finds words that only appear in the body', async () => {
    renderAt('/articles?q=theobromine')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 article for “theobromine”'))
  })
  it('ignores an unknown category', async () => {
    renderAt('/articles?category=Cats')
    expect(await screen.findByRole('status')).toHaveTextContent('16 articles')
  })
})

describe('article page', () => {
  it('renders the body, contents and related reads', async () => {
    const a = getMeta('blog5')!
    renderAt(`/articles/${a.slug}`)
    expect(await screen.findByRole('heading', { level: 1, name: a.title })).toBeInTheDocument()
    const toc = await screen.findByRole('complementary', { name: /on this page/i })
    const link = within(toc).getByRole('link', { name: 'Chocolate' })
    expect(link).toHaveAttribute('href', '#chocolate')
    fireEvent.click(link)
    expect(document.getElementById('chocolate')).toHaveTextContent('Chocolate')
    expect(screen.getByRole('heading', { name: /keep reading/i })).toBeInTheDocument()
    expect(document.title).toBe(`${a.title} · FurryFlix`)
  })
  it('redirects v1 urls to the new slug', async () => {
    renderAt('/blog3')
    await screen.findByRole('heading', { level: 1, name: getMeta('blog3')!.title })
    expect(currentLocation).toBe(`/articles/${getMeta('blog3')!.slug}`)
  })
  it('redirects /Vet and /DogTrain', async () => {
    renderAt('/Vet')
    await screen.findByRole('heading', { level: 1, name: /perfect vet/i })
    renderAt('/DogTrain')
    await waitFor(() => expect(currentLocation).toBe('/articles?category=Training'))
  })
  it('copies the link', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    renderAt(`/articles/${getMeta('blog1')!.slug}`)
    await userEvent.click(await screen.findByRole('button', { name: /copy link/i }))
    expect(writeText).toHaveBeenCalled()
    expect(await screen.findByRole('button', { name: /link copied/i })).toBeInTheDocument()
  })
  it('shows 404 for unknown pages and slugs', async () => {
    const { unmount } = renderAt('/articles/not-real')
    expect(await screen.findByRole('heading', { name: /trail went cold/i })).toBeInTheDocument()
    unmount()
    renderAt('/some/where')
    expect(await screen.findByRole('heading', { name: /trail went cold/i })).toBeInTheDocument()
    expect(document.title).toBe('Page not found · FurryFlix')
  })
})

describe('bookmarks', () => {
  it('saves from a card, shows a nav badge and lists it on /saved', async () => {
    const a = getMeta('blog1')!
    renderAt('/articles')
    const btn = await screen.findByRole('button', { name: `Save "${a.title}"` })
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('1 saved')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('ffx-bookmarks')!)).toEqual([a.slug])
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: /saved/i }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Saved' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: a.title })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /clear all/i }))
    expect(screen.getByText(/nothing saved yet/i)).toBeInTheDocument()
  })
})

describe('layout', () => {
  it('toggles and remembers the theme', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: /switch to dark/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('ffx-theme')).toBe('dark')
    expect(screen.getByRole('button', { name: /switch to light/i })).toBeInTheDocument()
  })
  it('opens and closes the mobile menu', async () => {
    renderAt('/')
    const btn = screen.getByRole('button', { name: /open menu/i })
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Contact' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Contact' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('breeds', () => {
  it('lists every breed, filters, and opens a gallery', async () => {
    renderAt('/breeds')
    expect(await screen.findByRole('heading', { name: /every breed \(5\)/i })).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/filter breeds/i), 'retr')
    expect(screen.getAllByRole('link', { name: /retriever/i })).toHaveLength(2)
    await userEvent.click(screen.getByRole('link', { name: 'Golden Retriever' }))
    expect(currentLocation).toBe('/breeds/retriever/golden')
    const gallery = await screen.findByRole('region', { name: 'Golden Retriever' })
    await waitFor(() => expect(within(gallery).getAllByRole('img')).toHaveLength(6))
    await userEvent.type(screen.getByLabelText(/filter breeds/i), 'zzz')
    expect(screen.getByText(/no breed matches/i)).toBeInTheDocument()
  })
  it('shows featured temperament notes and fetches fresh photos', async () => {
    renderAt('/breeds/pug')
    const gallery = await screen.findByRole('region', { name: 'Pug' })
    expect(within(gallery).getByText(/wrinkled face/i)).toBeInTheDocument()
    await waitFor(() => expect(within(gallery).getAllByRole('img')).toHaveLength(6))
    const first = within(gallery).getAllByRole('img')[0].getAttribute('src')
    await userEvent.click(within(gallery).getByRole('button', { name: /more photos/i }))
    await waitFor(() => expect(within(gallery).getAllByRole('img')[0].getAttribute('src')).not.toBe(first))
  })
  it('degrades gracefully when the photo API is down', async () => {
    vi.stubGlobal('fetch', vi.fn(dogFetch({ fail: true })))
    renderAt('/breeds/husky')
    expect(await screen.findByText(/couldn’t reach the photo service/i)).toBeInTheDocument()
    expect(await screen.findByText(/breed list couldn’t load/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /family favourites/i })).toBeInTheDocument()
  })
  it('lazy photos load when scrolled into view and fall back on error', async () => {
    renderAt('/breeds')
    await screen.findByRole('heading', { name: /every breed/i })
    const before = vi.mocked(fetch).mock.calls.length
    vi.stubGlobal('fetch', vi.fn(dogFetch({ fail: true })))
    act(() => observers.forEach((o) => o.fire()))
    await waitFor(() => expect(document.querySelector('[data-breed="labrador"] .photo__fallback span')).toHaveTextContent('Labrador'))
    expect(before).toBeGreaterThan(0)
  })
})

describe('contact', () => {
  const renderContact = (openMail = vi.fn()) => {
    render(<MemoryRouter><Contact openMail={openMail} /></MemoryRouter>)
    return openMail
  }
  it('validates, focuses the first error and clears it on edit', async () => {
    renderContact()
    await userEvent.click(screen.getByRole('button', { name: /write email/i }))
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(screen.getByText(/enter an email/i)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Name'), 'Aman')
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid')
  })
  it('opens a filled-in email and clears the draft', async () => {
    const openMail = renderContact()
    await userEvent.type(screen.getByLabelText('Name'), 'Aman')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co')
    await userEvent.selectOptions(screen.getByLabelText('Topic'), 'Article idea')
    await userEvent.type(screen.getByLabelText('Message'), 'Please write about senior dog care.')
    expect(JSON.parse(localStorage.getItem('ffx-contact-draft')!).name).toBe('Aman')
    await userEvent.click(screen.getByRole('button', { name: /write email/i }))
    expect(openMail).toHaveBeenCalledWith(expect.stringMatching(/^mailto:.+subject=%5BFurryFlix%5D%20Article%20idea/))
    expect(screen.getByRole('heading', { name: /your email is ready/i })).toBeInTheDocument()
    expect(localStorage.getItem('ffx-contact-draft')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /write another/i }))
    expect(screen.getByLabelText('Name')).toHaveValue('')
  })
  it('restores a saved draft', () => {
    localStorage.setItem('ffx-contact-draft', JSON.stringify({ name: 'Draft Dan' }))
    renderContact()
    expect(screen.getByLabelText('Name')).toHaveValue('Draft Dan')
  })
})
