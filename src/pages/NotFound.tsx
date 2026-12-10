import { Link } from 'react-router-dom'
import { Paw } from '../components/Icons'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="wrap empty empty--page">
      <Paw width={48} height={48} className="accent" />
      <h1>This trail went cold</h1>
      <p className="muted">We couldn’t find that page. It may have moved.</p>
      <div className="row">
        <Link to="/" className="btn">Go home</Link>
        <Link to="/articles" className="btn btn--ghost">Browse articles</Link>
      </div>
    </div>
  )
}
