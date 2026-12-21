import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Home } from 'lucide-react'
import { portfolio } from '../config'
import { certificationsForDoor, pad2, projectsForDoor } from '../lib/content'
import { DetailMissing } from '../components/ui/DetailMissing'
import { PillButton } from '../components/ui/PillButton'
import { StepNav } from '../components/StepNav'
import { DoorShowcase } from '../components/DoorShowcase'
import { ProjectPanel } from '../components/ProjectPanel'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

/** One page per door: the open door in the room, the skills behind it, and the projects built with them. */
export function ExpertiseDetailPage() {
  const { slug } = useParams()
  const { doors, learningNote, learningPracticeNote } = portfolio.expertise
  const index = doors.findIndex((item) => item.id === slug)
  const door = index >= 0 ? doors[index] : undefined
  const reduceMotion = useReducedMotion()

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
  const certifications = certificationsForDoor(door.id)
  const skillsTitle = door.learning ? 'What I am learning' : 'Skills in this door'
  const projectsTitle = door.learning ? 'Where I practise it' : 'Projects behind this door'
  const projectsKicker = door.learning ? 'Practice, not promises' : 'Proof, not promises'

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

          <div className="door-page__head">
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

          <div className="door-page__top-grid">
            <DoorShowcase door={door} index={index} total={doors.length} />

            <section className="door-page__skills" aria-labelledby="door-skills-title">
              <p className="door-page__kicker">
                {door.learning ? 'In progress' : 'Behind the door'}
              </p>
              <h2 id="door-skills-title" className="door-page__section-title">
                {skillsTitle}
              </h2>
              <ol className="skill-list skill-list--described">
                {door.skills.map((skill, skillIndex) => (
                  <motion.li
                    key={skill.name}
                    className="skill-list__item"
                    initial={reduceMotion ? false : { opacity: 0, y: 16, filter: 'blur(5px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.55,
                      ease: EASE_OUT,
                      delay: reduceMotion ? 0 : skillIndex * 0.09,
                    }}
                  >
                    <span className="skill-list__num" aria-hidden="true">
                      {pad2(skillIndex + 1)}
                    </span>
                    <span className="skill-list__body">
                      <span className="skill-list__name">{skill.name}</span>
                      <span className="skill-list__detail">{skill.detail}</span>
                    </span>
                    <span className="skill-list__dot" aria-hidden="true" />
                  </motion.li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </header>

      <section className="door-page__work" aria-labelledby="door-projects-title">
        <div className="container">
          <header className="door-page__section-head">
            <p className="door-page__kicker">{projectsKicker}</p>
            <h2 id="door-projects-title" className="door-page__section-title">
              {projectsTitle}
            </h2>
            {door.learning ? (
              <p className="door-page__section-lede">{learningPracticeNote}</p>
            ) : null}
          </header>

          {projects.length > 0 ? (
            <ol className="panel-stack">
              {projects.map((project, projectIndex) => (
                <ProjectPanel
                  key={project.id}
                  project={project}
                  index={projectIndex}
                  total={projects.length}
                />
              ))}
            </ol>
          ) : (
            <div className="door-page__empty">
              <p>
                There are no projects behind this door yet. When they are built, they will be
                listed here.
              </p>
            </div>
          )}
        </div>
      </section>

      {certifications.length > 0 ? (
        <section className="door-page__certs" aria-labelledby="door-certs-title">
          <div className="container">
            <header className="door-page__section-head">
              <p className="door-page__kicker">Certifications</p>
              <h2 id="door-certs-title" className="door-page__section-title">
                Relevant certifications
              </h2>
            </header>

            <ul className="cert-list">
              {certifications.map((cert) => (
                <li
                  key={cert.id}
                  className="cert-card"
                  style={{ '--cert-accent': cert.accent } as CSSProperties}
                >
                  <span className="cert-card__icon" aria-hidden="true">
                    <BadgeCheck size={19} strokeWidth={1.8} />
                  </span>
                  <div className="cert-card__body">
                    <span className="cert-card__issuer">{cert.issuer}</span>
                    <h3 className="cert-card__title">{cert.title}</h3>
                  </div>
                  {cert.verifyUrl ? (
                    <a
                      className="cert-card__verify"
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Verify ${cert.title} (opens in a new tab)`}
                    >
                      <span>Verify</span>
                      <ArrowUpRight size={13} strokeWidth={2.1} aria-hidden="true" />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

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
          backLabel="Back to the doors"
        />
      </div>
    </article>
  )
}
