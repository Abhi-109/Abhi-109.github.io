import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="stub-page" aria-labelledby="notfound-title">
      <div className="container">
        <h1 id="notfound-title">Page not found</h1>
        <p>That address does not match a page on this site.</p>
        <p>
          <Link to="/">Back to home</Link>
        </p>
      </div>
    </section>
  )
}
