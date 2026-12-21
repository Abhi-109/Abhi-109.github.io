import type { MouseEvent as ReactMouseEvent } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { ScrollManager } from './components/ScrollManager'
import { SiteFooter } from './components/SiteFooter'
import { ThemePullCord } from './components/ThemePullCord'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { useRoomTheme } from './hooks/useRoomTheme'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ExpertiseDetailPage } from './pages/ExpertiseDetailPage'
import { ProjectPage } from './pages/ProjectPage'
import { NotFoundPage } from './pages/NotFoundPage'

function skipToContent(event: ReactMouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  const main = document.getElementById('main')
  if (!main) return
  main.focus({ preventScroll: true })
  main.scrollIntoView({ block: 'start' })
}

interface AppRoutesProps {
  theme: ReturnType<typeof useRoomTheme>['theme']
  onToggleTheme: () => void
}

function AppRoutes({ theme, onToggleTheme }: AppRoutesProps) {
  const { pathname } = useLocation()

  return (
    <>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage theme={theme} onToggleTheme={onToggleTheme} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/expertise/:slug" element={<ExpertiseDetailPage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {pathname === '/' ? <SiteFooter /> : null}
      <ThemePullCord theme={theme} onToggle={onToggleTheme} />
      <div className="grain" aria-hidden="true" />
    </>
  )
}

export default function App() {
  const { theme, toggleTheme } = useRoomTheme()
  useSmoothScroll()

  return (
    <HashRouter>
      <ScrollManager />
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>
      <Navbar />
      <AppRoutes theme={theme} onToggleTheme={toggleTheme} />
    </HashRouter>
  )
}
