import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Code2, ExternalLink, Home } from 'lucide-react'
import { portfolio } from '../config'
import { doorForProject, pad2 } from '../lib/content'
import { DetailMissing } from '../components/ui/DetailMissing'
import { PillButton } from '../components/ui/PillButton'
import { StepNav } from '../components/StepNav'

/** Standalone case file for one project: the problem, the build, what came out. */
export function ProjectPage() {
  const { id } = useParams()
  const { items } = portfolio.projects
  const index = items.findIndex((item) => item.id === id)
  const project = index >= 0 ? items[index] : undefined

  if (!project) {
    return (
      <DetailMissing
        eyebrow="Projects / Case file not found"
        title="That case file does not exist."
        body="The address does not match one of the four case files. Go back to the projects section and choose a project."
      >
        <PillButton
          label="Back to projects"
          to="/#projects"
          variant="solid"
          icon={<ArrowLeft size={15} strokeWidth={1.9} />}
        />
        <PillButton
          label="Home"
          to="/"
          variant="outline"
          icon={<Home size={15} strokeWidth={1.9} />}
        />
      </DetailMissing>
    )
  }

  const door = doorForProject(project)
  const stamp = `Case ${pad2(index + 1)} / ${pad2(items.length)}`

  return (
    <article
      className="case-page"
      style={{ '--project-accent': project.accent } as CSSProperties}
      aria-labelledby="case-title"
    >
      <div className="container">
        <div className="detail-top">
          <Link className="detail-back" to="/#projects">
            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
            Back to projects
          </Link>
          <span className="detail-stamp" aria-label={`Case file ${index + 1} of ${items.length}`}>
            {stamp}
          </span>
        </div>

        <header className="case-page__hero">
          <p className="case-page__meta">
            <span className="case-page__category">
              <span className="case-page__dot" aria-hidden="true" />
              {project.categoryLabel}
            </span>
            <span className="case-page__period">{project.period}</span>
          </p>
          <h1 id="case-title" className="case-page__title">
            {project.title}
          </h1>
          <p className="case-page__tagline">{project.tagline}</p>
          <p className="case-page__summary">{project.summary}</p>
        </header>

        <figure className="case-page__cover">
          <img
            src={project.cover}
            alt={project.coverAlt}
            width={1600}
            height={1000}
            fetchPriority="high"
            decoding="async"
          />
        </figure>

        <div className="case-page__grid">
          <div className="case-page__col">
            <section className="project-file__section">
              <h2>The problem</h2>
              <p>{project.problem}</p>
            </section>
            <section className="project-file__section project-file__section--outcome">
              <h2>What came out</h2>
              <p>{project.outcome}</p>
            </section>
          </div>

          <section className="project-file__section project-file__section--approach">
            <h2>What I built</h2>
            <ul>
              {project.approach.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="case-page__bottom">
          <div className="case-page__actions">
            <div className="project-file__stack">
              <span className="project-file__stack-label">Stack</span>
              <ul aria-label={`${project.title} stack`}>
                {project.stack.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </div>

            {project.links.length > 0 ? (
              <div className="project-file__links">
                {project.links.map((link) => (
                  <PillButton
                    key={link.url}
                    label={link.label}
                    href={link.url}
                    external
                    variant={link.kind === 'live' ? 'solid' : 'outline'}
                    ariaLabel={`${link.label}: ${project.title}`}
                    icon={
                      link.kind === 'live' ? (
                        <ExternalLink size={15} strokeWidth={1.9} />
                      ) : (
                        <Code2 size={15} strokeWidth={1.9} />
                      )
                    }
                  />
                ))}
              </div>
            ) : null}
          </div>

          {door ? (
            <Link
              className="case-page__door"
              to={`/expertise/${door.id}`}
              style={{ '--door-accent': door.color } as CSSProperties}
            >
              <span className="case-page__door-kicker">Built behind the door</span>
              <span className="case-page__door-title">
                {door.title}
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </span>
            </Link>
          ) : null}
        </div>

        <StepNav
          items={items.map((item) => ({
            to: `/projects/${item.id}`,
            title: item.title,
            color: item.accent,
          }))}
          currentIndex={index}
          label="Other case files"
          prevLabel="Previous case"
          nextLabel="Next case"
          backTo="/#projects"
          backLabel="All case files"
        />
      </div>
    </article>
  )
}
