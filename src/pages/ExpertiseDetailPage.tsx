import { Link, useParams } from 'react-router-dom'
import { portfolio } from '../config'

/** Door pages arrive in group C; this holds the route until then. */
export function ExpertiseDetailPage() {
  const { slug } = useParams()
  const door = portfolio.expertise.doors.find((item) => item.id === slug)

  return (
    <section className="stub-page" aria-labelledby="door-stub-title">
      <div className="container">
        <h1 id="door-stub-title">{door ? door.title : 'Door not found'}</h1>
        <p>
          {door
            ? 'This door page is being rebuilt. Skills, related projects and certifications arrive in group C.'
            : 'That door does not exist. Go back and choose one of the four doors.'}
        </p>
        <p>
          <Link to="/#expertise">Back to the doors</Link>
        </p>
      </div>
    </section>
  )
}
