import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard'
import { DogPhoto } from '../components/DogPhoto'
import { Arrow, Paw, Search } from '../components/Icons'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { articles, categoryCounts, getMeta } from '../lib/catalog'
import { featuredBreeds } from '../lib/featured'
import { CATEGORIES } from '../lib/types'

const CAT_BLURB: Record<string, string> = {
  Training: 'Recall, leash manners and calmer chewing',
  'Health & Nutrition': 'Food, treats, toxins and vet visits',
  Care: 'Gear, safety and everyday routines',
  Grooming: 'Coats, nails and grooming careers',
  Breeds: 'Find a dog that fits your life',
  Lifestyle: 'Travel and busy-schedule tips',
}

export default function Home() {
  useDocumentTitle()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const counts = categoryCounts()
  const [lead, ...rest] = articles
  const vet = getMeta('vet')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    nav(q.trim() ? `/articles?q=${encodeURIComponent(q.trim())}` : '/articles')
  }

  return (
    <>
      <section className="hero">
        <div className="wrap hero__in">
          <div className="hero__copy">
            <p className="eyebrow"><Paw width={14} height={14} /> The dog-care magazine</p>
            <h1>Better days with your dog start here.</h1>
            <p className="lede">
              {articles.length} in-depth guides on training, nutrition, grooming and safety, plus a live explorer of every breed in the Dog CEO
              library.
            </p>
            <form className="search search--hero" role="search" onSubmit={submit}>
              <Search />
              <label htmlFor="hero-q" className="sr-only">Search articles</label>
              <input id="hero-q" type="search" placeholder="Try “recall”, “toxic foods”, “GPS collar”" value={q} onChange={(e) => setQ(e.target.value)} />
              <button className="btn" type="submit">Search</button>
            </form>
          </div>
          <div className="hero__art" aria-hidden="true">
            <DogPhoto breed="retriever/golden" alt="" eager className="hero__p1" />
            <DogPhoto breed="corgi/cardigan" alt="" eager className="hero__p2" />
            <DogPhoto breed="husky" alt="" eager className="hero__p3" />
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section__head">
          <h2>Browse by topic</h2>
          <Link to="/articles" className="more">All articles <Arrow width={16} height={16} /></Link>
        </div>
        <ul className="topics">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <Link to={`/articles?category=${encodeURIComponent(c)}`} className="topic">
                <span className="topic__name">{c}</span>
                <span className="topic__blurb">{CAT_BLURB[c]}</span>
                <span className="topic__count">{counts[c] ?? 0} {counts[c] === 1 ? 'guide' : 'guides'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <div className="section__head">
          <h2>Latest reads</h2>
        </div>
        <div className="grid grid--lead">
          <ArticleCard a={lead} feature />
          {rest.slice(0, 4).map((a) => <ArticleCard key={a.slug} a={a} />)}
        </div>
      </section>

      <section className="band">
        <div className="wrap band__in">
          <div>
            <p className="eyebrow">Breed explorer</p>
            <h2>Meet {featuredBreeds.length} family favourites, then browse every breed.</h2>
            <p className="muted">Temperament notes for popular breeds, with real photos from an open dataset of 20,000+ dog images.</p>
            <Link to="/breeds" className="btn">Explore breeds <Arrow width={16} height={16} /></Link>
          </div>
          <ul className="strip" aria-label="Featured breeds">
            {featuredBreeds.slice(0, 4).map((b) => (
              <li key={b.name}>
                <Link to={`/breeds/${b.path}`} className="strip__item">
                  <DogPhoto breed={b.path} alt="" />
                  <span>{b.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {vet && (
        <section className="wrap section callout">
          <div>
            <p className="eyebrow">Health</p>
            <h2>Choosing a vet you can trust</h2>
            <p className="muted">Where to look, what to ask about hours, fees and accreditation, and why you should tour the clinic before you commit.</p>
          </div>
          <Link to={`/articles/${vet.slug}`} className="btn btn--ghost">Read the guide <Arrow width={16} height={16} /></Link>
        </section>
      )}
    </>
  )
}
