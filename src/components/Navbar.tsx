import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { portfolio, socialLinks } from '../config'

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: portfolio.time.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: portfolio.time.timeZone,
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/** Where each top-level navigation entry goes. The four doors expand from `doors`. */
const ROUTES: Record<string, string> = {
  home: '/',
  about: '/about',
  projects: '/#projects',
  story: '/#story',
  contact: '/about#contact',
}

interface NavLinkItem {
  id: string
  label: string
  to: string
  swatch?: string
}

type NavEntry =
  | { kind: 'link'; item: NavLinkItem }
  | { kind: 'doors'; id: string; label: string; items: NavLinkItem[] }

const NAV_ENTRIES: NavEntry[] = portfolio.navigation.map((entry) => {
  if (entry.id === 'doors') {
    return {
      kind: 'doors',
      id: entry.id,
      label: entry.label,
      items: portfolio.expertise.doors.map((door) => ({
        id: `door-${door.id}`,
        label: door.navLabel ?? door.title,
        to: `/expertise/${door.id}`,
        swatch: door.color,
      })),
    }
  }
  return {
    kind: 'link',
    item: { id: entry.id, label: entry.label, to: ROUTES[entry.id] ?? '/' },
  }
})

/** Every link in display order: Home, About, the four doors, Projects, My story, Contact. */
const NAV_LINKS: NavLinkItem[] = NAV_ENTRIES.flatMap((entry) =>
  entry.kind === 'doors' ? entry.items : [entry.item],
)

function useLiveClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = window.setInterval(refresh, 1000)
    const onVisibilityChange = () => {
      if (!document.hidden) refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  const time = timeFormatter.format(now)
  const dateParts = dateFormatter.formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    dateParts.find((entry) => entry.type === type)?.value ?? ''
  const date = `${part('weekday')}, ${part('day')} ${part('month')} ${part('year')}`

  return { time, date }
}

function LiveClock() {
  const { time, date } = useLiveClock()
  const { city, cityCode, zoneLabel } = portfolio.time

  return (
    <div
      className="nav-clock"
      role="group"
      aria-label={`${city} local time: ${time}, ${date}`}
    >
      <span className="nav-clock__city" aria-hidden="true">
        {cityCode} · {zoneLabel}
      </span>
      <time className="nav-clock__time" dateTime={time}>
        {time}
      </time>
      <span className="nav-clock__date" aria-hidden="true">
        {date}
      </span>
    </div>
  )
}

function DoorSwatch({ color }: { color?: string }) {
  if (!color) return null
  return (
    <span
      className="nav-link__swatch"
      style={{ '--swatch': color } as CSSProperties}
      aria-hidden="true"
    />
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const location = useLocation()
  const { pathname, hash } = location
  const [closingVisible, setClosingVisible] = useState(false)

  useEffect(() => {
    setClosingVisible(false)
    const section = pathname === '/' && document.querySelector('.closing')
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => setClosingVisible(entry.isIntersecting))
    observer.observe(section)
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.key])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1181px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  const isCurrent = (id: string) => {
    if (pathname === '/' && closingVisible) return id === 'contact'
    if (id === 'home') return pathname === '/' && hash !== '#projects' && hash !== '#story'
    if (id === 'about') return pathname === '/about' && hash !== '#contact'
    if (id === 'contact') return pathname === '/about' && hash === '#contact'
    if (id === 'projects') {
      return pathname.startsWith('/projects/') || (pathname === '/' && hash === '#projects')
    }
    if (id === 'story') {
      return pathname === '/' && hash === '#story'
    }
    if (id.startsWith('door-')) return pathname === `/expertise/${id.slice('door-'.length)}`
    return false
  }

  const externalLinks = socialLinks.map((link) => ({
    id: link.label.toLowerCase(),
    label: link.label,
    href: link.url,
  }))

  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <Link className="brand" to="/" aria-label={`${portfolio.name} — home`}>
            {portfolio.initials}
            <span className="brand-dot" aria-hidden="true" />
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.id}
                className="nav-link"
                to={link.to}
                aria-current={isCurrent(link.id) ? 'page' : undefined}
              >
                <DoorSwatch color={link.swatch} />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="nav-right">
            <LiveClock />
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} strokeWidth={1.8} /> : <Menu size={18} strokeWidth={1.8} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="mobile-menu__links">
                {NAV_ENTRIES.map((entry) =>
                  entry.kind === 'doors' ? (
                    <li key={entry.id} className="mobile-menu__group">
                      <span className="mobile-menu__group-title">{entry.label}</span>
                      <ul className="mobile-doors">
                        {entry.items.map((item) => (
                          <li key={item.id}>
                            <Link
                              className="mobile-link mobile-link--door"
                              to={item.to}
                              aria-current={isCurrent(item.id) ? 'page' : undefined}
                              onClick={() => setMenuOpen(false)}
                            >
                              <DoorSwatch color={item.swatch} />
                              <span>{item.label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={entry.item.id}>
                      <Link
                        className="mobile-link"
                        to={entry.item.to}
                        aria-current={isCurrent(entry.item.id) ? 'page' : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span>{entry.item.label}</span>
                      </Link>
                    </li>
                  ),
                )}
                {externalLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      className="mobile-link mobile-link--external"
                      href={link.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mobile-menu__meta">
              <span className="mobile-menu__status">
                <span className="hero-status__dot" aria-hidden="true" />
                {portfolio.hero.availability}
              </span>
              <span>
                {portfolio.time.city}, India · {portfolio.time.zoneLabel}
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
