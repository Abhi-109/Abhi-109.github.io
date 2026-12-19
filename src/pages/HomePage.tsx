import { Hero } from '../components/Hero'
import { ExpertiseSection } from '../components/ExpertiseSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { AboutTeaser } from '../components/AboutTeaser'

interface HomePageProps {
  dark: boolean
}

export function HomePage({ dark }: HomePageProps) {
  return (
    <>
      <Hero />
      <ExpertiseSection dark={dark} />
      <ProjectsSection />
      <AboutTeaser />
    </>
  )
}
