import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { portfolio } from '../config'
import type { Project, ProjectFilter } from '../config'
import { SectionHeading } from './ui/SectionHeading'
import { PillButton } from './ui/PillButton'

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const ALL = 'all'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function countForFilter(filter: ProjectFilter['id'], items: readonly Project[]) {
  return filter === ALL ? items.length : items.filter((project) => project.category === filter).length
}

export function ProjectsSection() {
  const { projects, socials } = portfolio
  const { items } = projects

  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery('(max-width: 980px)')

  const [filter, setFilter] = useState<ProjectFilter['id']>(ALL)
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')
  const [announcement, setAnnouncement] = useState('')

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const fileRef = useRef<HTMLElement>(null)
  const scrollTimerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    },
    [],
  )

  const visibleProjects = useMemo(
    () => (filter === ALL ? items : items.filter((project) => project.category === filter)),
    [filter, items],
  )
  const activeProject = visibleProjects.find((project) => project.id === activeId) ?? visibleProjects[0]
  const activePosition = activeProject
    ? items.findIndex((project) => project.id === activeProject.id) + 1
    : 0

  const revealFile = () => {
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = window.setTimeout(
      () => {
        fileRef.current?.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        })
      },
      reduceMotion ? 90 : 170,
    )
  }

  const selectProject = (project: Project, scrollOnCompact: boolean) => {
    if (project.id === activeId) {
      if (compact && scrollOnCompact) revealFile()
      return
    }
    setActiveId(project.id)
    setAnnouncement(`${project.title} case file open.`)
    if (compact && scrollOnCompact) revealFile()
  }

  const changeFilter = (nextFilter: ProjectFilter['id']) => {
    if (nextFilter === filter) return
    const nextList =
      nextFilter === ALL ? items : items.filter((project) => project.category === nextFilter)
    const nextActive = nextList.find((project) => project.id === activeId) ?? nextList[0]
    setFilter(nextFilter)
    setActiveId(nextActive?.id ?? '')
    setAnnouncement(
      `Showing ${nextList.length} ${nextList.length === 1 ? 'project' : 'projects'}.`,
    )
  }

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % visibleProjects.length
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + visibleProjects.length) % visibleProjects.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = visibleProjects.length - 1
    }
    if (nextIndex === null) return

    event.preventDefault()
    const nextProject = visibleProjects[nextIndex]
    if (!nextProject) return
    setActiveId(nextProject.id)
    setAnnouncement(`${nextProject.title} case file open.`)
    tabRefs.current[nextProject.id]?.focus()
  }

  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeading
          id="projects-title"
          eyebrow={projects.eyebrow}
          titleLead={projects.titleLead}
          titleAccent={projects.titleAccent}
          intro={projects.intro}
        />

        <div className="projects__layout">
          <aside className="projects__aside">
            <div className="projects__filters" role="group" aria-label="Filter projects by field">
              {projects.filters.map((option) => {
                const count = countForFilter(option.id, items)
                const isActive = filter === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`project-filter${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    aria-label={`${option.label}, ${count} ${count === 1 ? 'project' : 'projects'}`}
                    onClick={() => changeFilter(option.id)}
                  >
                    <span>{option.label}</span>
                    <span className="project-filter__count" aria-hidden="true">
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="projects__aside-head" aria-hidden="true">
              <span>Case files</span>
              <span>
                {String(visibleProjects.length).padStart(2, '0')} shown
              </span>
            </div>

            <div className="project-tabs" role="tablist" aria-label="Choose a project">
              {visibleProjects.map((project, index) => {
                const isActive = activeProject?.id === project.id
                const position = items.findIndex((item) => item.id === project.id) + 1
                return (
                  <button
                    key={project.id}
                    ref={(node) => {
                      tabRefs.current[project.id] = node
                    }}
                    id={`project-tab-${project.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="project-panel"
                    tabIndex={isActive ? 0 : -1}
                    className={`project-tab${isActive ? ' is-active' : ''}`}
                    style={{ '--project-accent': project.accent } as CSSProperties}
                    onClick={() => selectProject(project, true)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    <span className="project-tab__index" aria-hidden="true">
                      {String(position).padStart(2, '0')}
                    </span>
                    <span className="project-tab__body">
                      <span className="project-tab__title">{project.title}</span>
                      <span className="project-tab__meta">
                        {project.categoryLabel} · {project.period}
                      </span>
                    </span>
                    <span className="project-tab__mark" aria-hidden="true">
                      <ArrowUpRight size={16} strokeWidth={1.9} />
                    </span>
                  </button>
                )
              })}
            </div>

            {socials.github ? (
              <a
                className="projects__more"
                href={socials.github}
                target="_blank"
                rel="noreferrer noopener"
              >
                <span>{projects.moreLabel}</span>
                <ArrowUpRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </a>
            ) : null}
          </aside>

          <div className="projects__file-slot">
            <AnimatePresence mode="wait" initial={false}>
              {activeProject ? (
                <motion.article
                  key={activeProject.id}
                  ref={fileRef}
                  id="project-panel"
                  role="tabpanel"
                  aria-labelledby={`project-tab-${activeProject.id}`}
                  className="project-file"
                  style={{ '--project-accent': activeProject.accent } as CSSProperties}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: reduceMotion ? 0.12 : 0.42, ease: EASE_OUT }}
                >
                  <figure className="project-file__cover">
                    <img
                      src={activeProject.cover}
                      alt={activeProject.coverAlt}
                      width={1600}
                      height={1000}
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="project-file__stamp" aria-hidden="true">
                      Case {String(activePosition).padStart(2, '0')} /{' '}
                      {String(items.length).padStart(2, '0')}
                    </figcaption>
                  </figure>

                  <div className="project-file__body">
                    <div className="project-file__meta">
                      <span className="project-file__category">
                        <span className="project-file__dot" aria-hidden="true" />
                        {activeProject.categoryLabel}
                      </span>
                      <span className="project-file__period">{activeProject.period}</span>
                      <Link
                        className="project-file__permalink"
                        to={`/projects/${activeProject.id}`}
                        aria-label={`Open full case file: ${activeProject.title}`}
                      >
                        Open full case file
                        <ArrowUpRight size={12} strokeWidth={2.1} aria-hidden="true" />
                      </Link>
                    </div>

                    <h3 className="project-file__title">{activeProject.title}</h3>
                    <p className="project-file__tagline">{activeProject.tagline}</p>
                    <p className="project-file__summary">{activeProject.summary}</p>

                    <div className="project-file__grid">
                      <div className="project-file__col">
                        <section className="project-file__section">
                          <h4>The problem</h4>
                          <p>{activeProject.problem}</p>
                        </section>
                        <section className="project-file__section project-file__section--outcome">
                          <h4>What came out</h4>
                          <p>{activeProject.outcome}</p>
                        </section>
                      </div>

                      <section className="project-file__section project-file__section--approach">
                        <h4>What I built</h4>
                        <ul>
                          {activeProject.approach.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </section>
                    </div>

                    <div className="project-file__bottom">
                      <div className="project-file__stack">
                        <span className="project-file__stack-label">Stack</span>
                        <ul aria-label={`${activeProject.title} stack`}>
                          {activeProject.stack.map((tool) => (
                            <li key={tool}>{tool}</li>
                          ))}
                        </ul>
                      </div>

                      {activeProject.links.length > 0 ? (
                        <div className="project-file__links">
                          {activeProject.links.map((link) => (
                            <PillButton
                              key={link.url}
                              label={link.label}
                              href={link.url}
                              external
                              variant={link.kind === 'live' ? 'solid' : 'outline'}
                              ariaLabel={`${link.label}: ${activeProject.title}`}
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
                  </div>
                </motion.article>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </section>
  )
}
