<div align="center">

<img src="docs/logo.svg" width="72" alt="FurryFlix logo" />

# FurryFlix

**A fast, accessible dog-care magazine.** 16 in-depth guides on training, nutrition, grooming and safety, plus a live explorer of every breed in the open Dog CEO library.

[**Live site →**](https://akaur54.github.io/FlurryFlix/)

[![CI](https://github.com/Akaur54/FlurryFlix/actions/workflows/ci.yml/badge.svg)](https://github.com/Akaur54/FlurryFlix/actions/workflows/ci.yml)
![Tests](https://img.shields.io/badge/tests-64%20passing-2ea44f?style=flat-square)
![Coverage](https://img.shields.io/badge/coverage-98%25-2ea44f?style=flat-square)
![Lighthouse accessibility](https://img.shields.io/badge/Lighthouse%20a11y-100-2ea44f?style=flat-square)
<br/>
![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)

<br/>

<img src="docs/screenshots/showcase.jpg" alt="FurryFlix home page on desktop, with the mobile home page and the dark-mode breed explorer on phones" />

</div>

---

## Highlights

- 🔎 **Full-text search** across all 12,740 words of article text. Title matches rank first, and the query lives in the URL so results can be shared.
- 🐕 **Breed explorer** built on the [Dog CEO API](https://dog.ceo/dog-api/), with photo galleries for every breed. Requests are cached, photos load lazily, and a drawn placeholder appears if the API is down.
- 📖 **Article pages** with reading time, a table of contents, a reading-progress bar, bookmarks and related reads.
- 🌗 **Dark mode** that follows the system setting and remembers the visitor's choice, with no flash on load.
- ♿ **Accessible by default**: Lighthouse accessibility score of 100, a skip link, keyboard focus states, labelled controls and reduced-motion support.
- ✅ **Tested and automated**: 64 tests at 98% line coverage. CI runs lint, typecheck, tests with a coverage gate and the build, then deploys to GitHub Pages.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/articles.jpg" alt="Articles page searching for 'training', with topic filters and article cards" /></td>
    <td width="50%"><img src="docs/screenshots/article.jpg" alt="Article page with title, reading time, photo and table of contents" /></td>
  </tr>
  <tr>
    <td align="center"><b>Search and topic filters</b><br/><sub>Live results with counts per topic</sub></td>
    <td align="center"><b>Article page</b><br/><sub>Reading time, contents, save and share</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/breeds.jpg" alt="Breed explorer in dark mode showing a Golden Retriever gallery and family favourites" /></td>
    <td width="50%"><img src="docs/screenshots/contact.jpg" alt="Contact form with name, email, topic and message fields" /></td>
  </tr>
  <tr>
    <td align="center"><b>Breed explorer (dark mode)</b><br/><sub>A gallery for every breed in the API</sub></td>
    <td align="center"><b>Contact form</b><br/><sub>Validates input and opens a filled-in email</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Three phone screens: home page, article contents in dark mode, and breed cards in dark mode" />
  <br/><sub><b>Built for phones too</b>: the layout adapts from 390 px phones to wide desktops</sub>
</p>

---

## v2 by the numbers

v1 was my first React project (Create React App, 2023). v2 rewrites it with the same content and brand. Every figure below was measured on both builds in the same environment.

| Metric | v1 (CRA) | v2 | Change |
|---|:---:|:---:|:---:|
| Lighthouse performance, mobile (median of 3) | 93 | **96** | +3 |
| Largest Contentful Paint, mobile | 3.05 s | **1.87 s** | **−39%** |
| Lighthouse accessibility, mobile / desktop | 78 / 89 | **100 / 100** | +22 / +11 |
| First-load JavaScript (gzip) | 92.1 kB | **70.6 kB** | **−23%** |
| Article text in the first load | all of it | **0 kB**, loaded on demand | |
| npm audit vulnerabilities | 115 (5 critical) | **0** | −115 |
| Installed packages | 1,569 | **282** | −82% |
| Automated tests | 1, failing | **64 passing** | |
| Line / branch coverage | none | **98% / 94.6%** | |
| Components needed for 16 articles | 15 hand-written JSX files | **1 data-driven page** | |
| Routes | 23 hard-coded | **8**, with all 23 old URLs redirected | |
| Hot-linked watermarked stock images | 43 | **0** | |

<sub>Lighthouse ran in headless Chrome with the default mobile and desktop presets, against <code>vite preview</code> for v2 and a static server for v1.</sub>

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    R[HashRouter] --> P[Lazy-loaded pages]
    P --> C[(catalog.json<br/>titles, dates, word counts)]
    P -. on demand .-> L[(library chunk<br/>article text, search index)]
    P --> D[Dog CEO client]
    P --> S[(localStorage<br/>bookmarks, theme, drafts)]
  end
  D -- de-duplicated, cached for the session --> API[(dog.ceo API)]
```

- **Content as data.** Articles live in `src/content/` as structured blocks (headings, paragraphs, lists, inline links). `scripts/build-content.mjs` regenerates word counts, and CI fails if they are stale.
- **Small first load.** The home page ships only the catalog. Article text and the search index arrive in a separate chunk when a visitor opens an article or searches.
- **Resilient images.** Photos are requested only when they scroll near the viewport. Responses are cached for the session, and a failed request shows a drawn placeholder instead of a broken image.
- **Safe content.** Links inside article text are limited to `http`, `https` and `mailto`.

<details>
<summary><b>Project structure</b></summary>

```
src/
  content/       catalog.json (metadata) · bodies.json (article text)
  lib/           catalog · library (lazy) · dogApi · contact · storage · text
  hooks/         useBookmarks · useTheme · useAsync · useDocumentTitle
  components/    Layout · ArticleCard · ArticleBody · DogPhoto · RichText · ErrorBoundary
  pages/         Home · Articles · ArticlePage · Breeds · Saved · Contact · NotFound
  test/          setup, fake Dog CEO API, router render helper
scripts/build-content.mjs
.github/workflows/ci.yml                  lint → typecheck → test + coverage → build → deploy
.github/workflows/claude-code-review.yml  AI review on every pull request
```
</details>

---

## Getting started

```bash
git clone https://github.com/Akaur54/FlurryFlix.git
cd FlurryFlix
npm ci
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Runs the 64 tests |
| `npm run coverage` | Runs the tests with a coverage report in `./coverage` (fails under 85%) |
| `npm run lint` · `npm run typecheck` | ESLint (zero warnings allowed) and TypeScript strict mode |
| `npm run build` | Production build in `./dist` |
| `node scripts/build-content.mjs` | Regenerates the catalog after editing article text |

The contact form sends to the address in `VITE_CONTACT_EMAIL`, or to the default in `src/lib/contact.ts`.

## CI/CD

Every push and pull request runs **content check → lint → typecheck → tests with an 85% coverage gate → build**. Coverage and gzip bundle sizes are posted to the job summary. A push to `main` then publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

Pull requests also get an automated **Claude code review** with inline comments. This needs an `ANTHROPIC_API_KEY` repository secret.

## Credits

Dog photos come from the [Dog CEO API](https://dog.ceo/dog-api/) and its [open image collection](https://github.com/jigsawpieces/dog-api-images), which is based on the Stanford Dogs Dataset. Articles are general guidance, not veterinary advice.

<div align="center"><sub>Built by <a href="https://github.com/Akaur54">Amanpreet Kaur</a></sub></div>
