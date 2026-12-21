import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Circle,
  Clock,
  Code2,
  ExternalLink,
  FileText,
  ImageOff,
} from 'lucide-react'
import type { DoorProject } from '../config'
import { pad2 } from '../lib/content'

function previewAddress(project: DoorProject) {
  if (project.preview.kind === 'banner') return 'Project banner'
  if (project.preview.kind === 'placeholder') return 'Preview pending'

  const live = project.links.find((link) => link.kind === 'live')
  if (live) {
    try {
      const url = new URL(live.url)
      const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '')
      return `${url.hostname}${path}`
    } catch {
      return 'Live app'
    }
  }
  return 'App screenshot'
}

/** Browser-window mockup: a real screenshot, the project banner, or a labelled placeholder. */
function ProjectMockup({ project }: { project: DoorProject }) {
  const { preview } = project

  return (
    <figure className={`mockup mockup--${preview.kind}`} aria-label={`${project.title} preview`}>
      <div className="mockup__bar" aria-hidden="true">
        <span className="mockup__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="mockup__address">{previewAddress(project)}</span>
      </div>
      <div className="mockup__screen">
        {preview.kind === 'placeholder' ? (
          <div className="mockup__placeholder" role="img" aria-label={preview.note ?? preview.label}>
            <span className="mockup__placeholder-icon" aria-hidden="true">
              <ImageOff size={26} strokeWidth={1.5} />
            </span>
            <span className="mockup__placeholder-label">{preview.label}</span>
            {preview.note ? <span className="mockup__placeholder-note">{preview.note}</span> : null}
          </div>
        ) : (
          <img
            src={preview.src}
            alt={preview.alt ?? `${project.title} preview`}
            width={1600}
            height={1000}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
      {preview.kind === 'banner' ? (
        <figcaption className="mockup__tag">Project banner — no app screenshot yet</figcaption>
      ) : null}
    </figure>
  )
}

interface ProjectPanelProps {
  project: DoorProject
  index: number
  total: number
}

/** One stacked project panel on a door page. */
export function ProjectPanel({ project, index, total }: ProjectPanelProps) {
  const titleId = `panel-title-${project.id}`
  const inProgress = project.inProgress

  return (
    <li
      className="panel-stack__item"
      style={{ '--panel-index': index, '--panel-accent': project.accent } as CSSProperties}
    >
      <article className="project-panel" aria-labelledby={titleId}>
        <div className="project-panel__copy">
          <p className="project-panel__meta">
            <span className="project-panel__count">
              {pad2(index + 1)} / {pad2(total)}
            </span>
            <span className="project-panel__category">
              <span className="project-panel__dot" aria-hidden="true" />
              {project.categoryLabel}
            </span>
            <span className="project-panel__period">{project.period}</span>
            {inProgress ? (
              <span className="project-panel__badge">
                <Clock size={12} strokeWidth={2.1} aria-hidden="true" />
                In progress
              </span>
            ) : null}
          </p>

          <h3 id={titleId} className="project-panel__title">
            {project.title}
          </h3>

          <p className="project-panel__summary">{project.summary}</p>

          <ul className="project-panel__tags" aria-label={`${project.title} tags`}>
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          {inProgress ? (
            <div className="project-panel__progress">
              <div className="project-panel__progress-col">
                <h4 className="project-panel__progress-title">Built</h4>
                <ul className="project-panel__list project-panel__list--built">
                  {inProgress.built.map((item) => (
                    <li key={item}>
                      <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="project-panel__progress-col">
                <h4 className="project-panel__progress-title">Planned</h4>
                <ul className="project-panel__list project-panel__list--planned">
                  {inProgress.planned.map((item) => (
                    <li key={item}>
                      <Circle size={11} strokeWidth={1.8} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="project-panel__outcome">
              <span className="project-panel__outcome-label">What I built</span>
              {project.outcome}
            </p>
          )}

          <div className="project-panel__actions">
            {project.links.map((link) => (
              <a
                key={link.url}
                className={`project-panel__btn project-panel__btn--${link.kind === 'live' ? 'solid' : 'outline'}`}
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${link.label}: ${project.title} (opens in a new tab)`}
              >
                {link.kind === 'live' ? (
                  <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Code2 size={14} strokeWidth={2} aria-hidden="true" />
                )}
                <span>{link.label}</span>
              </a>
            ))}
            {project.caseFile ? (
              <Link
                className="project-panel__case"
                to={`/projects/${project.id}`}
                aria-label={`Open case file: ${project.title}`}
              >
                <FileText size={14} strokeWidth={2} aria-hidden="true" />
                <span>Read the case file</span>
                <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>

        <ProjectMockup project={project} />
      </article>
    </li>
  )
}
