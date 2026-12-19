import { useEffect, useState } from 'react'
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

/** Where each navbar entry goes. Contact lives in the bottom section of the About page. */
const ROUTES: Record<string, { to: string; isAvailable: boolean }> = {
  home: { to: '/', isAvailable: true },
  about: { to: '/about', isAvailable: true },
  expertise: { to: '/#expertise', isAvailable: true },
  projects: { to: '/#projects', isAvailable: true },
  journey: { to: '/about#journey', isAvailable: true },
  contact: { to: '/about#contact', isAvailable: true },
}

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

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const location = useLocation()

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
    const desktop = window.matchMedia('(min-width: 1061px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  const isCurrent = (id: string) =>
    (id === 'home' && location.pathname === '/') ||
    (id === 'about' && location.pathname === '/about') ||
    (id === 'expertise' && location.pathname.startsWith('/expertise/')) ||
    (id === 'projects' && location.pathname.startsWith('/projects/'))

  const sectionLinks = portfolio.navigation.map((item) => ({
    ...item,
    ...ROUTES[item.id],
  }))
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
            {sectionLinks.map((link) =>
              link.isAvailable ? (
                <Link
                  key={link.id}
                  className="nav-link"
                  to={link.to}
                  aria-current={isCurrent(link.id) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ) : (
                <span key={link.id} className="nav-link" aria-disabled="true" title="Coming soon">
                  {link.label}
                </span>
              ),
            )}
            {externalLinks.map((link) => (
              <a
                key={link.id}
                className="nav-link"
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {link.label}
                <ArrowUpRight className="nav-link__arrow" size={12} strokeWidth={2} aria-hidden="true" />
              </a>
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
                {sectionLinks.map((link) => (
                  <li key={link.id}>
                    {link.isAvailable ? (
                      <Link
                        className="mobile-link"
                        to={link.to}
                        aria-current={isCurrent(link.id) ? 'page' : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span>{link.label}</span>
                      </Link>
                    ) : (
                      <span className="mobile-link" aria-disabled="true">
                        <span>{link.label}</span>
                        <span className="mobile-link__soon">Soon</span>
                      </span>
                    )}
                  </li>
                ))}
                {externalLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      className="mobile-link"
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
