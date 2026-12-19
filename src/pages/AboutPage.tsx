import type { CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, Download, Mail } from 'lucide-react'
import { portfolio, socialLinks } from '../config'
import { JourneySection } from '../components/JourneySection'
import { PillButton } from '../components/ui/PillButton'

/** About page: a short introduction, education, the journey timeline and contact. */
export function AboutPage() {
  const { about, hero, facts, email } = portfolio
  const hasResume = hero.resume.url.length > 0

  return (
    <article className="about" aria-labelledby="about-title">
      <header className="about__hero">
        <div className="container">
          <div className="about__hero-grid">
            <div className="about__hero-copy">
              <p className="about__eyebrow">
                <span className="about__eyebrow-dot" aria-hidden="true" />
                {about.eyebrow}
              </p>
              <h1 id="about-title" className="about__title">
                <span className="about__title-line">{about.titleLead}</span>{' '}
                <span className="about__title-line about__title-line--accent">
                  {about.titleAccent}
                </span>
              </h1>
              <p className="about__lede">{hero.intro}</p>
              <div className="about__actions">
                <PillButton
                  label="See my journey"
                  to="/about#journey"
                  variant="solid"
                  icon={<ArrowRight size={15} strokeWidth={1.9} />}
                />
                <PillButton
                  label="Email me"
                  href={`mailto:${email}`}
                  variant="outline"
                  icon={<Mail size={15} strokeWidth={1.9} />}
                />
              </div>
            </div>

            <aside className="about__card" aria-label="At a glance">
              <p className="about__card-kicker">At a glance</p>
              <ul className="about__facts">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              <p className="about__status">
                <span className="hero-status__dot" aria-hidden="true" />
                <span>{hero.availability}</span>
              </p>
            </aside>
          </div>
        </div>
      </header>

      <section className="about-education" aria-labelledby="about-education-title">
        <div className="container">
          <header className="about-education__head">
            <p className="about__eyebrow">
              <span className="about__eyebrow-dot" aria-hidden="true" />
              {about.educationEyebrow}
            </p>
            <h2 id="about-education-title" className="about-education__title">
              {about.educationTitleLead}{' '}
              <span>{about.educationTitleAccent}</span>
            </h2>
          </header>

          <div className="about-education__grid">
            {about.education.map((entry) => (
              <article
                key={entry.id}
                className="edu-card"
                style={{ '--edu-accent': entry.accent } as CSSProperties}
              >
                <p className="edu-card__period">{entry.period}</p>
                <h3 className="edu-card__title">{entry.qualification}</h3>
                <p className="edu-card__place">{entry.place}</p>
                <p className="edu-card__detail">{entry.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <JourneySection />

      <section id="contact" className="about-contact" aria-labelledby="contact-title">
        <div className="container">
          <div className="about-contact__inner">
            <p className="about__eyebrow">
              <span className="about__eyebrow-dot" aria-hidden="true" />
              {about.contactEyebrow}
            </p>
            <h2 id="contact-title" className="about-contact__title">
              {about.contactTitleLead} <span>{about.contactTitleAccent}</span>
            </h2>
            <p className="about-contact__intro">{about.contactIntro}</p>

            <a className="about-contact__mail" href={`mailto:${email}`}>
              <span>{email}</span>
              <ArrowUpRight size={24} strokeWidth={1.8} aria-hidden="true" />
            </a>

            <div className="about-contact__actions">
              {socialLinks.map((link) => (
                <PillButton
                  key={link.label}
                  label={link.label}
                  href={link.url}
                  external
                  variant="outline"
                  ariaLabel={`${link.label} (opens in a new tab)`}
                  icon={<ArrowUpRight size={15} strokeWidth={1.9} />}
                />
              ))}
              {hasResume ? (
                <PillButton
                  label={hero.resume.label}
                  href={hero.resume.url}
                  download
                  variant="solid"
                  icon={<Download size={15} strokeWidth={1.9} />}
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
