import { portfolio } from '../config'
import type { Certification, DoorProject, ExpertiseDoor, Project, ProjectCategory } from '../config'

/** Which real projects sit behind each door, in display order. */
const DOOR_PROJECTS: Record<string, readonly string[]> = {
  'data-analysis': ['olist-sql-analytics', 'last-mile-route-deviation-analytics'],
  'machine-learning-ai': ['resume-job-matcher', 'constellate'],
  'programming-cs': ['pulseheap', 'codelens'],
  // Practice projects for the learning door: pipelines and cloud deployment at work.
  'currently-learning': ['constellate', 'resume-job-matcher'],
}

/** Which door a project was built behind, taken from its field. */
const CATEGORY_DOOR: Record<ProjectCategory, string> = {
  data: 'data-analysis',
  ai: 'machine-learning-ai',
  software: 'programming-cs',
}

function toDoorProject(project: Project): DoorProject {
  return {
    id: project.id,
    title: project.title,
    categoryLabel: project.categoryLabel,
    period: project.period,
    accent: project.accent,
    summary: project.tagline,
    outcome: project.outcome,
    tags: project.stack,
    links: project.links,
    preview: project.preview ?? {
      kind: 'banner',
      src: project.cover,
      alt: project.coverAlt,
      label: 'Project banner',
    },
    inProgress: project.inProgress,
    caseFile: true,
  }
}

function allDoorProjects(): DoorProject[] {
  return [...portfolio.projects.items.map(toDoorProject), ...portfolio.projects.more]
}

/** Projects shown on a door page, in the order set by DOOR_PROJECTS. */
export function projectsForDoor(doorId: string): DoorProject[] {
  const ids = DOOR_PROJECTS[doorId] ?? []
  const all = allDoorProjects()
  return ids
    .map((id) => all.find((project) => project.id === id))
    .filter((project): project is DoorProject => Boolean(project))
}

/** Certifications relevant to a door. */
export function certificationsForDoor(doorId: string): Certification[] {
  return portfolio.certifications.filter((cert) => cert.doors.includes(doorId))
}

export function doorForProject(project: Pick<Project, 'category'>): ExpertiseDoor | undefined {
  const doorId = CATEGORY_DOOR[project.category]
  return portfolio.expertise.doors.find((door) => door.id === doorId)
}

/** "01" style two-digit labels for doors and case files. */
export function pad2(value: number) {
  return String(value).padStart(2, '0')
}
