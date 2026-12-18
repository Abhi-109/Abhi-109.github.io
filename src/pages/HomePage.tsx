import { Hero } from '../components/Hero'
import { ExpertiseSection } from '../components/ExpertiseSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { JourneySection } from '../components/JourneySection'

interface HomePageProps {
  dark: boolean
}

export function HomePage({ dark }: HomePageProps) {
  return (
    <>
      <Hero />
      <ExpertiseSection dark={dark} />
      <ProjectsSection />
      <JourneySection />
    </>
  )
}
