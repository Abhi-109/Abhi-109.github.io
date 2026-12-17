import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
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
  const [available, setAvailable] = useState<Record<string, boolean>>({ home: true })
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const next: Record<string, boolean> = {}
    for (const item of portfolio.navigation) {
      next[item.id] = item.id === 'home' || document.getElementById(item.id) !== null
    }
    setAvailable(next)
  }, [])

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

  const sectionLinks = portfolio.navigation.map((item) => ({
    ...item,
    href: `#${item.id}`,
    external: false,
    isAvailable: available[item.id] ?? item.id === 'home',
  }))
  const externalLinks = socialLinks.map((link) => ({
    id: link.label.toLowerCase(),
    label: link.label,
    href: link.url,
    external: true,
    isAvailable: true,
  }))
  const allLinks = [...sectionLinks, ...externalLinks]

  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <a className="brand" href="#home" aria-label={`${portfolio.name} — home`}>
            {portfolio.initials}
            <span className="brand-dot" aria-hidden="true" />
          </a>

          <nav className="nav-links" aria-label="Primary">
            {allLinks.map((link) => (
              <a
                key={link.id}
                className="nav-link"
                href={link.href}
                aria-current={link.id === 'home' ? 'page' : undefined}
                aria-disabled={!link.isAvailable ? 'true' : undefined}
                tabIndex={link.isAvailable ? undefined : -1}
                title={!link.isAvailable ? 'Coming soon' : undefined}
                onClick={(event) => {
                  if (!link.isAvailable) event.preventDefault()
                }}
                {...(link.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
              >
                {link.label}
                {link.external ? (
                  <ArrowUpRight className="nav-link__arrow" size={12} strokeWidth={2} aria-hidden="true" />
                ) : null}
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
                {allLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      className="mobile-link"
                      href={link.href}
                      aria-current={link.id === 'home' ? 'page' : undefined}
                      aria-disabled={!link.isAvailable ? 'true' : undefined}
                      onClick={(event) => {
                        if (!link.isAvailable) {
                          event.preventDefault()
                          return
                        }
                        setMenuOpen(false)
                      }}
                      {...(link.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                    >
                      <span>{link.label}</span>
                      {link.external ? (
                        <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
                      ) : !link.isAvailable ? (
                        <span className="mobile-link__soon">Soon</span>
                      ) : null}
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
