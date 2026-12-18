import { Link, useParams } from 'react-router-dom'
import { portfolio } from '../config'

/** The standalone case-file page is completed in group C; this holds the route until then. */
export function ProjectPage() {
  const { id } = useParams()
  const project = portfolio.projects.items.find((item) => item.id === id)

  return (
    <section className="stub-page" aria-labelledby="project-stub-title">
      <div className="container">
        <h1 id="project-stub-title">{project ? project.title : 'Project not found'}</h1>
        <p>
          {project
            ? `The full case file page for ${project.title} arrives in group C.`
            : 'That case file does not exist. Go back to the projects section to choose one.'}
        </p>
        <p>
          <Link to="/#projects">Back to projects</Link>
        </p>
      </div>
    </section>
  )
}
