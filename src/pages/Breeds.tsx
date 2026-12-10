import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DogPhoto } from '../components/DogPhoto'
import { Search, Shuffle } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { breedImages, breedName, freshBreedImages, listBreeds } from '../lib/dogApi'
import { featuredBreeds } from '../lib/featured'

const GALLERY = 6

function Gallery({ path }: { path: string }) {
  const [round, setRound] = useState(0)
  // the first set is cached for the session; "More photos" always asks for a new one
  const state = useAsync(() => (round ? freshBreedImages(path, GALLERY) : breedImages(path, GALLERY)), `${path}#${round}`)
  const profile = featuredBreeds.find((b) => b.path === path)
  const name = profile?.name ?? breedName(path)

  return (
    <section className="gallery" aria-labelledby="g-h">
      <div className="gallery__head">
        <div>
          <p className="eyebrow"><Link to="/breeds">All breeds</Link></p>
          <h2 id="g-h">{name}</h2>
          {profile && <p className="muted gallery__about">{profile.about}.</p>}
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRound((r) => r + 1)} disabled={state.status === 'loading'}>
          <Shuffle width={16} height={16} /> More photos
        </button>
      </div>
      {state.status === 'error' ? (
        <p className="notice" role="alert">Couldn’t reach the photo service. Check your connection and try “More photos”.</p>
      ) : (
        <ul className="gallery__grid" aria-busy={state.status === 'loading'}>
          {state.status === 'ready'
            ? state.data.map((src, i) => (
                <li key={src + i}><DogPhoto breed={path} src={src} alt={`${name}, photo ${i + 1}`} /></li>
              ))
            : Array.from({ length: GALLERY }, (_, i) => <li key={i}><div className="photo skeleton" /></li>)}
        </ul>
      )}
    </section>
  )
}

export default function Breeds() {
  const params = useParams()
  const selected = params.breed ? [params.breed, params['*']].filter(Boolean).join('/') : null
  useDocumentTitle(selected ? breedName(selected) : 'Breeds')
  const [q, setQ] = useState('')
  const all = useAsync(listBreeds, 'all')

  const filtered = useMemo(() => {
    if (all.status !== 'ready') return []
    const t = q.trim().toLowerCase()
    return t ? all.data.filter((b) => b.name.toLowerCase().includes(t)) : all.data
  }, [all, q])

  return (
    <div className="wrap page">
      <header className="page__head">
        <h1>Breeds</h1>
        <p className="lede">Temperament notes for ten family favourites, and photos of every breed in the open Dog CEO library.</p>
      </header>

      {selected && <Gallery key={selected} path={selected} />}

      <section className="section" aria-labelledby="fav-h">
        <div className="section__head"><h2 id="fav-h">Family favourites</h2></div>
        <ul className="breeds">
          {featuredBreeds.map((b) => (
            <li key={b.name}>
              <Link to={`/breeds/${b.path}`} className={`breed ${selected === b.path ? 'is-on' : ''}`} aria-current={selected === b.path ? 'page' : undefined}>
                <DogPhoto breed={b.path} alt="" />
                <span className="breed__name">{b.name}</span>
                <span className="breed__about">{b.about}.</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="all-h">
        <div className="section__head section__head--wrap">
          <h2 id="all-h">Every breed {all.status === 'ready' && <span className="muted">({all.data.length})</span>}</h2>
          <div className="search search--sm">
            <Search />
            <label htmlFor="bq" className="sr-only">Filter breeds</label>
            <input id="bq" type="search" placeholder="Filter breeds" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {all.status === 'loading' && <p className="muted" aria-busy="true">Loading breed list…</p>}
        {all.status === 'error' && <p className="notice" role="alert">The breed list couldn’t load. The favourites above still work offline.</p>}
        {all.status === 'ready' && (
          filtered.length ? (
            <ul className="pills">
              {filtered.map((b) => (
                <li key={b.path}><Link to={`/breeds/${b.path}`} className={`pill ${selected === b.path ? 'is-on' : ''}`}>{b.name}</Link></li>
              ))}
            </ul>
          ) : (
            <p className="muted">No breed matches “{q}”.</p>
          )
        )}
      </section>
    </div>
  )
}
