import { Link } from 'react-router-dom'

/** Full About page arrives in group D; this holds the route and its hash targets. */
export function AboutPage() {
  return (
    <section className="stub-page" aria-labelledby="about-stub-title">
      <div className="container">
        <h1 id="about-stub-title">About</h1>
        <p>
          The full story, journey, education and contact sections are being rebuilt. They arrive
          in group D of this revision.
        </p>
        <p>
          <Link to="/">Back to home</Link>
        </p>
        <div id="journey" className="stub-anchor" aria-hidden="true" />
        <div id="contact" className="stub-anchor" aria-hidden="true" />
      </div>
    </section>
  )
}
