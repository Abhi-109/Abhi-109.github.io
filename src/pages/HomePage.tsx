import { Hero } from '../components/Hero'
import { ExpertiseSection } from '../components/ExpertiseSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { AboutTeaser } from '../components/AboutTeaser'
import type { RoomTheme } from '../hooks/useRoomTheme'

interface HomePageProps {
  theme: RoomTheme
  onToggleTheme: () => void
}

export function HomePage({ theme, onToggleTheme }: HomePageProps) {
  return (
    <>
      <Hero theme={theme} onToggleTheme={onToggleTheme} />
      <ExpertiseSection dark={theme === 'dark'} />
      <ProjectsSection />
      <AboutTeaser />
    </>
  )
}
