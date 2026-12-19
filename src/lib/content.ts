import { portfolio } from '../config'
import type { ExpertiseDoor, Project, ProjectCategory } from '../config'

/** Which real projects sit behind each door. The learning door has none yet. */
const DOOR_PROJECTS: Record<string, readonly string[]> = {
  'data-analysis': ['olist-sql-analytics'],
  'machine-learning-ai': ['constellate'],
  'programming-cs': ['codelens', 'pulseheap'],
  'currently-learning': [],
}

/** Which door a project was built behind, taken from its field. */
const CATEGORY_DOOR: Record<ProjectCategory, string> = {
  data: 'data-analysis',
  ai: 'machine-learning-ai',
  software: 'programming-cs',
}

export function projectsForDoor(doorId: string): Project[] {
  const ids = DOOR_PROJECTS[doorId] ?? []
  return portfolio.projects.items.filter((project) => ids.includes(project.id))
}

export function doorForProject(project: Project): ExpertiseDoor | undefined {
  const doorId = CATEGORY_DOOR[project.category]
  return portfolio.expertise.doors.find((door) => door.id === doorId)
}

/** "01" style two-digit labels for doors and case files. */
export function pad2(value: number) {
  return String(value).padStart(2, '0')
}
