# 🐾 FurryFlix

A fast, accessible dog-care magazine: 16 in-depth guides on training, nutrition, grooming and safety, a live breed explorer backed by the open [Dog CEO API](https://dog.ceo/dog-api/), full-text search, bookmarks and dark mode.

**Live:** https://akaur54.github.io/FlurryFlix/

![CI](https://github.com/Akaur54/FlurryFlix/actions/workflows/ci.yml/badge.svg)

Built with React 18, TypeScript, React Router 7 and Vite 7. Tested with Vitest and Testing Library. Deployed to GitHub Pages by GitHub Actions.

---

## v2 by the numbers

v1 was my first React project (Create React App, 2023). v2 is a rewrite of the same content with the same brand. Every figure below was measured on both builds, in the same environment, on 10 Dec 2026.

| | v1 (CRA) | v2 | Change |
|---|---|---|---|
| Lighthouse performance, mobile (median of 3) | 93 | **96** | +3 |
| Largest Contentful Paint, mobile (median of 3) | 3.05 s | **1.87 s** | **−39%** |
| Lighthouse accessibility, mobile | 78 | **100** | +22 |
| Lighthouse accessibility, desktop | 89 | **100** | +11 |
| Lighthouse SEO | 100 | 100 | = |
| First-load JavaScript (gzip) | 92.1 kB, one bundle | **70.5 kB** + 7 lazy route chunks | **−23%** |
| Article text on first load | all of it | **0 kB** (29.8 kB chunk, loaded on demand) | |
| npm audit vulnerabilities | 115 (5 critical, 38 high) | **0** | −115 |
| Installed packages | 1,569 | **282** | **−82%** |
| Automated tests | 1 (the CRA default, failing) | **64 passing** | |
| Test coverage (lines / branches) | none | **98% / 94.6%** | CI fails under 85% |
| Components for 16 articles | 15 hand-written JSX files + 3 listing pages | **1 data-driven page** | |
| Hard-coded routes | 23 | **8**, with redirects so all 23 old URLs still work | |
| Hot-linked images | 43 watermarked iStock previews + 5 dead `source.unsplash.com` links | **0** (openly licensed Dog CEO photos, drawn fallback) | |
| Unused server packages in the client (express, nodemailer, cors, axios, concurrently) | 5 | **0** | |

Lighthouse ran headless Chrome against `vite preview` (v2) and a static server (v1) with the default mobile and desktop presets. Best practices is 96 on both: the sandbox where I measured blocks external image hosts, so both builds log failed image requests.

## What changed

**Content as data.** The 15 article components (`blog1.js` … `Readmore5.js`) and the vet guide were parsed into structured JSON (`src/content/bodies.json`): headings, paragraphs, lists and inline bold/italic/links. One `ArticlePage` renders all of them. `scripts/build-content.mjs` regenerates the catalog (titles, categories, dates, word counts) and CI fails if it is stale. Data fixes during the migration:
- 16 leftover JSX fragments removed
- a duplicated title fixed
- an impossible date (31 April) corrected
- 7 fake list-item headings turned into real `h3`s

**Features**
- **Search** across titles, excerpts and full article text, ranked title > excerpt > body. The query is kept in the URL, so results can be shared.
- **Topics** (Training, Health & Nutrition, Care, Grooming, Breeds, Lifestyle) with counts.
- **Article pages** with reading time, a table of contents, a reading-progress bar, copy-link and related reads.
- **Bookmarks** saved on the device. They stay in sync across components and browser tabs (`useSyncExternalStore` plus the `storage` event).
- **Breed explorer**: 10 family favourites with temperament notes, every breed in the Dog CEO library with a filter, and a photo gallery per breed. Requests are de-duplicated in memory and cached for the session. Photos load only when they scroll near the viewport. If the API is down, a drawn placeholder is shown.
- **Contact form** with validation and accessible errors (focus goes to the first problem). Drafts are saved on the device. Submitting opens the visitor's mail app with the message filled in. v1 only wrote to `localStorage` and showed a fake "sent".
- **Dark mode** that follows the system setting and remembers the visitor's choice, with no flash on load.
- **404 page**, an error boundary, a skip link, reduced-motion support and a layout that works from phone to desktop widths.

**Engineering**
- TypeScript strict mode, ESLint with zero warnings allowed, and lazy-loaded routes.
- `HashRouter`, so deep links work on GitHub Pages without a server.
- Self-hosted variable fonts (Fredoka and Inter). No third-party font requests.
- Links inside article content are restricted to `http`, `https` and `mailto`.

## Project structure

```
src/
  content/       catalog.json (metadata) · bodies.json (article text)
  lib/           catalog · library (lazy) · dogApi · contact · storage · text
  hooks/         useBookmarks · useTheme · useAsync · useDocumentTitle
  components/    Layout · ArticleCard · ArticleBody · DogPhoto · RichText · …
  pages/         Home · Articles · ArticlePage · Breeds · Saved · Contact · NotFound
  test/          setup, fake Dog CEO API, router render helper
scripts/build-content.mjs
.github/workflows/ci.yml                 lint → typecheck → test + coverage → build → deploy
.github/workflows/claude-code-review.yml AI review on every pull request
```

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # 64 tests
npm run coverage   # coverage report in ./coverage
npm run build      # production build in ./dist
```

The contact form sends to the address in `VITE_CONTACT_EMAIL`, or to the default set in `src/lib/contact.ts`.

## CI/CD

- **CI** (`ci.yml`) runs on every push and pull request:
  1. content check
  2. lint and typecheck
  3. tests with an 85% coverage gate
  4. production build

  It writes coverage and gzip bundle sizes to the job summary. On `main` it then publishes `dist/` to the `gh-pages` branch.
- **Claude Code Review** (`claude-code-review.yml`) reviews each pull request and posts inline comments. One-time setup: add an `ANTHROPIC_API_KEY` repository secret.

## Credits

Dog photos come from the [Dog CEO API](https://dog.ceo/dog-api/), which serves the Stanford Dogs Dataset. The articles are general guidance, not veterinary advice.
