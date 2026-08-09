import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="appStatePage">
      <section className="appStateCard">
        <p className="appStateKicker">404</p>
        <h1>Page not found</h1>
        <p>The page may have moved, or the address may be incorrect.</p>
        <div className="appStateActions">
          <Link to="/">Return home</Link>
          <Link to="/packages">Browse packages</Link>
        </div>
      </section>
    </main>
  )
}

