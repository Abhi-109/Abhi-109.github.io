import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface AnimatedRoleProps {
  roles: readonly string[]
  intervalMs?: number
}

interface FlipState {
  role: string
  pageIndex: number
  token: number
}

const RING_COUNT = 6
const FLIP_DURATION = 0.62

export function AnimatedRole({ roles, intervalMs = 3400 }: AnimatedRoleProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [flip, setFlip] = useState<FlipState | null>(null)
  const reduceMotion = useReducedMotion()
  const indexRef = useRef(0)
  const tokenRef = useRef(0)

  const activeRole = roles[index] ?? roles[0]
  const pageNumber = String(index + 1).padStart(2, '0')
  const pageCount = String(roles.length).padStart(2, '0')

  const selectRole = useCallback(
    (nextIndex: number) => {
      const currentIndex = indexRef.current
      if (nextIndex === currentIndex || nextIndex < 0 || nextIndex >= roles.length) return

      indexRef.current = nextIndex
      setIndex(nextIndex)

      if (!reduceMotion) {
        tokenRef.current += 1
        setFlip({
          role: roles[currentIndex],
          pageIndex: currentIndex,
          token: tokenRef.current,
        })
      }
    },
    [reduceMotion, roles],
  )

  useEffect(() => {
    if (paused || reduceMotion || roles.length < 2) return
    const timer = window.setInterval(() => {
      selectRole((indexRef.current + 1) % roles.length)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs, paused, reduceMotion, roles.length, selectRole])

  return (
    <div
      className="role-block"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div
        className="role-calendar"
        role="group"
        aria-roledescription="carousel"
        aria-label="Roles I am growing into"
      >
        <div className="calendar-rings" aria-hidden="true">
          {Array.from({ length: RING_COUNT }, (_, ring) => (
            <span className="calendar-ring" key={ring} />
          ))}
        </div>

        <div className="calendar-well" aria-live="polite" aria-atomic="true">
          {/* The next/current sheet sits underneath and is revealed as the old sheet turns over. */}
          <div className="calendar-page">
            <span className="calendar-meta">
              <span>Role</span>
              <span>
                {pageNumber} / {pageCount}
              </span>
            </span>
            <span className="calendar-role">{activeRole}</span>
          </div>

          {flip ? (
            <motion.div
              key={flip.token}
              className="calendar-page calendar-page--turning"
              aria-hidden="true"
              initial={{ rotateX: 0 }}
              animate={{ rotateX: 102 }}
              transition={{ duration: FLIP_DURATION, ease: [0.6, 0.04, 0.3, 1] }}
              style={{ transformOrigin: '50% 0%' }}
              onAnimationComplete={() => {
                setFlip((current) => (current && current.token === flip.token ? null : current))
              }}
            >
              <span className="calendar-meta">
                <span>Role</span>
                <span>
                  {String(flip.pageIndex + 1).padStart(2, '0')} / {pageCount}
                </span>
              </span>
              <span className="calendar-role">{flip.role}</span>
            </motion.div>
          ) : null}
        </div>
      </div>

      <div className="role-ticks" role="group" aria-label="Choose a role">
        {roles.map((role, roleIndex) => (
          <button
            key={role}
            type="button"
            className={`role-tick${roleIndex === index ? ' is-active' : ''}`}
            onClick={() => selectRole(roleIndex)}
            aria-label={`Show role: ${role}`}
            aria-pressed={roleIndex === index}
          >
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}
