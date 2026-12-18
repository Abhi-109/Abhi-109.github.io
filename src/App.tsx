import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { ExpertiseSection } from './components/ExpertiseSection'
import { ProjectsSection } from './components/ProjectsSection'
import { JourneySection } from './components/JourneySection'
import { ThemePullCord } from './components/ThemePullCord'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { useRoomTheme } from './hooks/useRoomTheme'

export default function App() {
  const { theme, toggleTheme } = useRoomTheme()
  useSmoothScroll()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <ExpertiseSection dark={theme === 'dark'} />
        <ProjectsSection />
        <JourneySection />
      </main>
      <ThemePullCord theme={theme} onToggle={toggleTheme} />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
