import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Copy, Mail } from 'lucide-react'
import { portfolio, socialLinks } from '../config'
import { PillButton } from './ui/PillButton'
import './ClosingSection.css'

const commands = [
  `>>> print("hello, ${portfolio.shortName}")`,
  `>>> status = "${portfolio.hero.availability.toLowerCase()}"`,
  `>>> location = "${portfolio.time.city}, India"`,
].join('\n')

function ContactTerminal({ started }: { started: boolean }) {
  const reduced = useReducedMotion()
  const [length, setLength] = useState(0)
  useEffect(() => {
    if (reduced || !started) return
    const start = performance.now()
    const timer = window.setInterval(() => {
      const count = Math.min(commands.length, Math.floor((performance.now() - start) / 24))
      setLength(count)
      if (count === commands.length) window.clearInterval(timer)
    }, 48)
    return () => window.clearInterval(timer)
  }, [started, reduced])

  return (
    <div className="contact-terminal">
      <div className="contact-terminal__bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="contact-terminal__body">
        <code className="contact-terminal__transcript">{commands}</code>
        <code aria-hidden="true">{reduced ? commands : commands.slice(0, length)}<span className="contact-terminal__cursor" /></code>
      </div>
    </div>
  )
}

export function ClosingSection() {
  const { closing, email } = portfolio
  const hasEmail = email.length > 0
  const section = useRef<HTMLElement>(null)
  const started = useInView(section, { once: true })
  const timer = useRef(0)
  const [copyStatus, setCopyStatus] = useState('')
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyStatus('Copied ✓')
    } catch {
      setCopyStatus(email)
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopyStatus(''), 2000)
  }

  return (
    <section ref={section} className="closing" aria-labelledby="closing-title">
      <div className="container closing__grid">
        <div className="closing__inner">
          <p className="closing__eyebrow">
            <span className="closing__eyebrow-dot" aria-hidden="true" />
            {closing.eyebrow}
          </p>
          <h2 id="closing-title" className="closing__title">
            {closing.titleLead}{' '}
            <span className="closing__title-accent">{closing.titleAccent}</span>
          </h2>
          <p className="closing__line">{closing.line}</p>

          <div className="closing__actions">
            {hasEmail ? (
              <PillButton
                label={closing.emailLabel}
                href={`mailto:${email}`}
                variant="solid"
                ariaLabel={`Email ${portfolio.name}`}
                icon={<Mail size={15} strokeWidth={1.9} aria-hidden="true" />}
              />
            ) : null}
            {hasEmail && (
              <PillButton label={copyStatus === 'Copied ✓' ? copyStatus : 'Copy email'} variant="outline"
                onClick={copyEmail} icon={<Copy size={15} aria-hidden="true" />} />
            )}
            {socialLinks.map((link) => (
              <PillButton
                key={link.label}
                label={link.label}
                href={link.url}
                external
                variant="outline"
                ariaLabel={`${link.label} (opens in a new tab)`}
                icon={<ArrowUpRight size={15} strokeWidth={1.9} aria-hidden="true" />}
              />
            ))}
          </div>
          <span role="status" className={copyStatus === email ? undefined : 'sr-only'}>{copyStatus}</span>
        </div>
        <ContactTerminal started={started} />
      </div>
    </section>
  )
}
