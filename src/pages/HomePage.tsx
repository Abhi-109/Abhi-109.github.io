import { Hero } from '../components/Hero'
import { ExpertiseSection } from '../components/ExpertiseSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { StorySection } from '../components/StorySection'
import { ClosingSection } from '../components/ClosingSection'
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
      <StorySection />
      <ClosingSection />
    </>
  )
}
