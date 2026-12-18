import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Download } from 'lucide-react'
import { portfolio } from '../config'
import { SectionHeading } from './ui/SectionHeading'
import { PillButton } from './ui/PillButton'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function JourneySection() {
  const { journey, hero } = portfolio
  const { chapters } = journey
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLOListElement>(null)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 60%', 'end 55%'],
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  })

  const hasResume = hero.resume.url.length > 0

  return (
    <section id="journey" className="journey" aria-labelledby="journey-title">
      <div className="container">
        <SectionHeading
          id="journey-title"
          eyebrow={journey.eyebrow}
          titleLead={journey.titleLead}
          titleAccent={journey.titleAccent}
          intro={journey.intro}
        />

        <div className="journey__stage">
          <div className="journey__rail" aria-hidden="true">
            <motion.span
              className="journey__rail-fill"
              style={{ scaleY: reduceMotion ? 1 : progress }}
            />
          </div>

          <ol ref={trackRef} className="journey__track">
            {chapters.map((chapter, index) => {
              const side = index % 2 === 0 ? 'left' : 'right'
              return (
                <motion.li
                  key={chapter.id}
                  className={`journey__row journey__row--${side}${chapter.current ? ' is-current' : ''}`}
                  style={{ '--chapter-accent': chapter.accent } as CSSProperties}
                  initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2, margin: '0px 0px -6% 0px' }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE_OUT }}
                >
                  <span className="journey__node" aria-hidden="true" />

                  <article className="journey__card">
                    <div className="journey__card-top">
                      <span className="journey__kicker">
                        <span className="journey__kicker-dot" aria-hidden="true" />
                        {chapter.kicker}
                      </span>
                      <span className="journey__year">{chapter.year}</span>
                    </div>

                    <h3 className="journey__card-title">{chapter.title}</h3>
                    <p className="journey__card-body">{chapter.body}</p>

                    {chapter.tags && chapter.tags.length > 0 ? (
                      <ul className="journey__tags" aria-label={`Focus: ${chapter.title}`}>
                        {chapter.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    ) : null}

                    {chapter.current ? (
                      <p className="journey__status">
                        <span className="hero-status__dot" aria-hidden="true" />
                        <span>{hero.availability}</span>
                      </p>
                    ) : null}
                  </article>
                </motion.li>
              )
            })}
          </ol>
        </div>

        <div className="journey__foot">
          <p className="journey__foot-note">{journey.footNote}</p>
          <PillButton
            label={hero.resume.label}
            href={hasResume ? hero.resume.url : undefined}
            disabled={!hasResume}
            download
            icon={<Download size={16} strokeWidth={1.9} />}
            variant="solid"
          />
        </div>
      </div>
    </section>
  )
}
