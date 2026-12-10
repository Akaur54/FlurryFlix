import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ErrorBoundary } from './components/ErrorBoundary'
import Home from './pages/Home'

const Articles = lazy(() => import('./pages/Articles'))
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
const Breeds = lazy(() => import('./pages/Breeds'))
const Saved = lazy(() => import('./pages/Saved'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

/** v1 URLs (/blog3, /Readmore2, /Vet ...) keep working. */
function Legacy() {
  const { legacy = '' } = useParams()
  return <Navigate to={`/articles/${legacy}`} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="articles" element={<Articles />} />
        <Route path="articles/:slug" element={<ArticlePage />} />
        <Route path="breeds" element={<Breeds />} />
        <Route path="breeds/:breed/*" element={<Breeds />} />
        <Route path="saved" element={<Saved />} />
        <Route path="contact" element={<Contact />} />
        <Route path="Blogs" element={<Navigate to="/articles" replace />} />
        <Route path="DogTrain" element={<Navigate to="/articles?category=Training" replace />} />
        <Route path="DogBreed" element={<Navigate to="/breeds" replace />} />
        <Route path="Vet" element={<Navigate to="/articles/vet" replace />} />
        <Route path="Contact" element={<Navigate to="/contact" replace />} />
        <Route path=":legacy" element={<LegacyOr404 />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function LegacyOr404() {
  const { legacy = '' } = useParams()
  return /^(blog\d+|readmore\d+)$/i.test(legacy) ? <Legacy /> : <NotFound />
}

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <Suspense fallback={<div className="wrap loading" aria-busy="true">Loading…</div>}>
          <AppRoutes />
        </Suspense>
      </HashRouter>
    </ErrorBoundary>
  )
}
