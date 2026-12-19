import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '../config'
import { SectionHeading } from './ui/SectionHeading'
import { PillButton } from './ui/PillButton'

/** Short About section on the home page, linking to the full /about page. */
export function AboutTeaser() {
  const { about, hero, facts } = portfolio
  return (
    <section className="about-teaser" aria-labelledby="about-teaser-title">
      <div className="container">
        <SectionHeading
          id="about-teaser-title"
          eyebrow={about.eyebrow}
          titleLead={about.teaserTitleLead}
          titleAccent={about.teaserTitleAccent}
          intro={hero.intro}
        />
        <div className="about-teaser__row">
          <ul className="about-teaser__facts" aria-label="Quick facts">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <PillButton
            label={about.teaserCta}
            to="/about"
            variant="solid"
            icon={<ArrowUpRight size={15} strokeWidth={1.9} />}
          />
        </div>
      </div>
    </section>
  )
}
