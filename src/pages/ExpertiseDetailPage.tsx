import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Home } from 'lucide-react'
import { portfolio } from '../config'
import { pad2, projectsForDoor } from '../lib/content'
import { DetailMissing } from '../components/ui/DetailMissing'
import { PillButton } from '../components/ui/PillButton'
import { StepNav } from '../components/StepNav'

/** One page per door: what sits behind it, and the real projects built with those skills. */
export function ExpertiseDetailPage() {
  const { slug } = useParams()
  const { doors, learningNote } = portfolio.expertise
  const index = doors.findIndex((item) => item.id === slug)
  const door = index >= 0 ? doors[index] : undefined

  if (!door) {
    return (
      <DetailMissing
        eyebrow="Expertise / Door not found"
        title="That door does not exist."
        body="The address does not match one of the four doors. Go back to the gallery and choose a door, or open its page from the plain-text list."
      >
        <PillButton
          label="Back to the doors"
          to="/#expertise"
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

  const projects = projectsForDoor(door.id)
  const skillsTitle = door.learning ? 'What I am learning' : 'Skills in this door'

  return (
    <article
      className="door-page"
      style={{ '--door-accent': door.color } as CSSProperties}
      aria-labelledby="door-title"
    >
      <header className="door-page__hero">
        <div className="container">
          <div className="detail-top">
            <Link className="detail-back" to="/#expertise">
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
              Back to the doors
            </Link>
            <span className="detail-stamp" aria-label={`Door ${index + 1} of ${doors.length}`}>
              Door {pad2(index + 1)} / {pad2(doors.length)}
            </span>
          </div>

          <div className="door-page__hero-grid">
            <div className="door-page__intro">
              <p className="door-page__eyebrow">
                <span className="door-page__eyebrow-dot" aria-hidden="true" />
                Expertise / {door.plate}
              </p>
              <h1 id="door-title" className="door-page__title">
                {door.title}
              </h1>
              <p className="door-page__lede">{door.summary}</p>
              {door.learning ? (
                <p className="door-page__note">
                  <span className="door-page__note-dot" aria-hidden="true" />
                  <span>{learningNote}</span>
                </p>
              ) : null}
            </div>

            <div className="door-arch" aria-hidden="true">
              <div className="door-arch__frame">
                <div className="door-arch__leaf">
                  <span className="door-arch__plate">{door.plate}</span>
                  <span className="door-arch__handle" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="door-page__body">
        <div className="container door-page__grid">
          <section className="door-page__skills" aria-labelledby="door-skills-title">
            <p className="door-page__kicker">{door.learning ? 'In progress' : 'Behind the door'}</p>
            <h2 id="door-skills-title" className="door-page__section-title">
              {skillsTitle}
            </h2>
            <ol className="skill-list">
              {door.skills.map((skill, skillIndex) => (
                <li key={skill} className="skill-list__item">
                  <span className="skill-list__num" aria-hidden="true">
                    {pad2(skillIndex + 1)}
                  </span>
                  <span className="skill-list__name">{skill}</span>
                  <span className="skill-list__dot" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </section>

          <section className="door-page__related" aria-labelledby="door-projects-title">
            <p className="door-page__kicker">Proof, not promises</p>
            <h2 id="door-projects-title" className="door-page__section-title">
              {projects.length > 0 ? 'Related projects' : 'Practice projects'}
            </h2>

            {projects.length > 0 ? (
              <ul className="door-projects">
                {projects.map((project) => (
                  <li key={project.id}>
                    <Link
                      className="door-project"
                      to={`/projects/${project.id}`}
                      aria-label={`Open case file: ${project.title}`}
                    >
                      <figure className="door-project__cover">
                        <img
                          src={project.cover}
                          alt={project.coverAlt}
                          width={1600}
                          height={1000}
                          loading="lazy"
                          decoding="async"
                        />
                      </figure>
                      <span className="door-project__body">
                        <span className="door-project__meta">
                          {project.categoryLabel} · {project.period}
                        </span>
                        <span className="door-project__title">{project.title}</span>
                        <span className="door-project__tagline">{project.tagline}</span>
                        <span className="door-project__cta">
                          Open case file
                          <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="door-page__empty">
                <p>
                  There are no practice projects behind this door yet. When they are built, they
                  will be listed here.
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="container">
          <StepNav
            items={doors.map((item) => ({
              to: `/expertise/${item.id}`,
              title: item.title,
              color: item.color,
            }))}
            currentIndex={index}
            label="Other doors"
            prevLabel="Previous door"
            nextLabel="Next door"
            backTo="/#expertise"
            backLabel="All four doors"
          />
        </div>
      </div>
    </article>
  )
}
