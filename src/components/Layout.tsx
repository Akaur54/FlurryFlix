import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useBookmarks } from '../hooks/useBookmarks'
import { useTheme } from '../hooks/useTheme'
import { CATEGORIES } from '../lib/types'
import { Close, Menu, Moon, Paw, Sun } from './Icons'

const NAV = [
  { to: '/articles', label: 'Articles' },
  { to: '/breeds', label: 'Breeds' },
  { to: '/saved', label: 'Saved' },
  { to: '/contact', label: 'Contact' },
]

export function Layout() {
  const { theme, toggle } = useTheme()
  const { saved } = useBookmarks()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        Skip to content
      </a>
      <header className="top">
        <div className="wrap top__in">
          <Link to="/" className="logo" aria-label="FurryFlix home">
            <span className="logo__mark"><Paw width={18} height={18} /></span>
            <span>Furry<b>Flix</b></span>
          </Link>
          <nav aria-label="Main" className={`nav ${open ? 'is-open' : ''}`} id="main-nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="nav__link">
                {n.label}
                {n.to === '/saved' && saved.length > 0 && <span className="badge" aria-label={`${saved.length} saved`}>{saved.length}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="top__actions">
            <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="wrap loading" aria-busy="true">Loading…</div>}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="foot">
        <div className="wrap foot__in">
          <div>
            <Link to="/" className="logo logo--foot">
              <span className="logo__mark"><Paw width={16} height={16} /></span>
              <span>Furry<b>Flix</b></span>
            </Link>
            <p className="muted">Practical, vet-informed reading for people who share their life with a dog.</p>
          </div>
          <nav aria-label="Topics">
            <h2 className="foot__h">Topics</h2>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c}><Link to={`/articles?category=${encodeURIComponent(c)}`}>{c}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Site">
            <h2 className="foot__h">Site</h2>
            <ul>
              {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            </ul>
          </nav>
        </div>
        <div className="wrap foot__base muted">
          <span>© {new Date().getFullYear()} FurryFlix · by Amanpreet Kaur</span>
          <span>
            Photos from the <a href="https://dog.ceo/dog-api/" target="_blank" rel="noopener noreferrer">Dog CEO API</a> (Stanford Dogs Dataset). Articles are general guidance, not veterinary advice.
          </span>
        </div>
      </footer>
    </>
  )
}
