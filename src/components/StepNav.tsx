import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export interface StepNavItem {
  to: string
  title: string
  /** Decorative accent (dot or line) — never used for text. */
  color?: string
}

interface StepNavProps {
  items: readonly StepNavItem[]
  currentIndex: number
  label: string
  prevLabel: string
  nextLabel: string
  backTo: string
  backLabel: string
}

/** Previous / next pager that wraps around, with a link back to the full list. */
export function StepNav({
  items,
  currentIndex,
  label,
  prevLabel,
  nextLabel,
  backTo,
  backLabel,
}: StepNavProps) {
  if (items.length < 2 || currentIndex < 0) return null

  const prev = items[(currentIndex - 1 + items.length) % items.length]
  const next = items[(currentIndex + 1) % items.length]

  return (
    <nav className="step-nav" aria-label={label}>
      <Link
        className="step-nav__link step-nav__link--prev"
        to={prev.to}
        rel="prev"
        style={{ '--step-accent': prev.color ?? 'var(--work-accent)' } as CSSProperties}
      >
        <span className="step-nav__kicker">
          <ArrowLeft size={13} strokeWidth={2} aria-hidden="true" />
          {prevLabel}
        </span>
        <span className="step-nav__title">{prev.title}</span>
      </Link>

      <Link className="step-nav__back" to={backTo}>
        {backLabel}
      </Link>

      <Link
        className="step-nav__link step-nav__link--next"
        to={next.to}
        rel="next"
        style={{ '--step-accent': next.color ?? 'var(--work-accent)' } as CSSProperties}
      >
        <span className="step-nav__kicker">
          {nextLabel}
          <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="step-nav__title">{next.title}</span>
      </Link>
    </nav>
  )
}
