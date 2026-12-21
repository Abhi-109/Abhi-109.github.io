import { ArrowUpRight, Mail } from 'lucide-react'
import { portfolio, socialLinks } from '../config'
import { PillButton } from './ui/PillButton'

/** Closing section on the home page: one heading, one line and the contact buttons. */
export function ClosingSection() {
  const { closing, email } = portfolio
  const hasEmail = email.length > 0

  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="container">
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
        </div>
      </div>
    </section>
  )
}
