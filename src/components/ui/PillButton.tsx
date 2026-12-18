import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'

const MotionLink = motion.create(Link)

interface PillButtonProps {
  label: string
  href?: string
  /** Internal route for a hash-router link (for example "/#projects"). */
  to?: string
  onClick?: () => void
  variant?: 'solid' | 'outline'
  icon: ReactNode
  disabled?: boolean
  status?: string
  external?: boolean
  download?: boolean
  ariaLabel?: string
}

export function PillButton({
  label,
  href,
  to,
  onClick,
  variant = 'solid',
  icon,
  disabled = false,
  status,
  external = false,
  download = false,
  ariaLabel,
}: PillButtonProps) {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 260, damping: 22, mass: 0.45 })
  const springY = useSpring(y, { stiffness: 260, damping: 22, mass: 0.45 })

  const handleMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (disabled || reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - (rect.left + rect.width / 2)) * 0.12)
    y.set((event.clientY - (rect.top + rect.height / 2)) * 0.2)
  }

  const resetMagnet = () => {
    x.set(0)
    y.set(0)
  }

  const className = `pill pill--${variant}${disabled ? ' is-disabled' : ''}`
  const content = (
    <>
      <span className="pill__label">{label}</span>
      {status ? <span className="pill__status">{status}</span> : null}
      <span className="pill__knob" aria-hidden="true">
        {icon}
      </span>
    </>
  )

  if (to && !disabled) {
    return (
      <MotionLink
        className={className}
        to={to}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={resetMagnet}
        onBlur={resetMagnet}
        style={{ x: reduceMotion ? 0 : springX, y: reduceMotion ? 0 : springY }}
        aria-label={ariaLabel ?? label}
      >
        {content}
      </MotionLink>
    )
  }

  if (href && !disabled) {
    return (
      <motion.a
        className={className}
        href={href}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={resetMagnet}
        onBlur={resetMagnet}
        style={{ x: reduceMotion ? 0 : springX, y: reduceMotion ? 0 : springY }}
        aria-label={ariaLabel ?? label}
        download={download ? '' : undefined}
        {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      >
        {content}
      </motion.a>
    )
  }

  return (
    <motion.button
      type="button"
      className={className}
      onClick={disabled ? undefined : onClick}
      onPointerMove={handleMove}
      onPointerLeave={resetMagnet}
      onBlur={resetMagnet}
      style={{ x: reduceMotion ? 0 : springX, y: reduceMotion ? 0 : springY }}
      disabled={disabled}
      aria-label={ariaLabel ?? (status ? `${label} — ${status}` : label)}
      title={status}
    >
      {content}
    </motion.button>
  )
}
