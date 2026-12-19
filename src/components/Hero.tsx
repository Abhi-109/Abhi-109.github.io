import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ArrowDownRight, Download } from 'lucide-react'
import { portfolio } from '../config'
import { AnimatedRole } from './AnimatedRole'
import { Portrait } from './Portrait'
import { ThemeToggle } from './ThemeToggle'
import { PillButton } from './ui/PillButton'
import type { RoomTheme } from '../hooks/useRoomTheme'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const copyContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.075, delayChildren: 0.1 },
  },
}

const copyItem: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(7px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.78, ease: EASE_OUT },
  },
}

interface HeroProps {
  theme: RoomTheme
  onToggleTheme: () => void
}

export function Hero({ theme, onToggleTheme }: HeroProps) {
  const { hero, facts } = portfolio
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 46])

  const hasResume = hero.resume.url.length > 0

  return (
    <section id="home" ref={sectionRef} className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <motion.div
          className="hero-copy"
          style={{ y: copyY }}
          variants={copyContainer}
          initial={reduceMotion ? false : 'hidden'}
          animate="show"
        >
          <motion.p className="hero-status" variants={copyItem}>
            <span className="hero-status__dot" aria-hidden="true" />
            <span>{hero.availability}</span>
          </motion.p>

          <motion.h1 id="hero-title" className="hero-title" variants={copyItem}>
            <span className="hero-title__line">{hero.greeting.lead}</span>{' '}
            <span className="hero-title__line">
              {hero.greeting.name}
              <span className="hero-title__dot">.</span>
            </span>
          </motion.h1>

          <motion.div className="hero-role" variants={copyItem}>
            <p className="hero-connector">{hero.connector}</p>
            <AnimatedRole roles={hero.roles} />
          </motion.div>

          <motion.p className="hero-intro" variants={copyItem}>
            {hero.intro}
          </motion.p>

          <motion.div className="hero-actions" variants={copyItem}>
            <PillButton
              label={hero.primaryCta.label}
              to={`/#${hero.primaryCta.target}`}
              icon={<ArrowDownRight size={17} strokeWidth={1.9} />}
              variant="solid"
            />
            <PillButton
              label={hero.resume.label}
              href={hasResume ? hero.resume.url : undefined}
              disabled={!hasResume}
              download
              status={!hasResume ? 'Soon' : undefined}
              icon={<Download size={16} strokeWidth={1.9} />}
              variant="outline"
            />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </motion.div>
        </motion.div>

        <div className="hero-portrait">
          <Portrait />
        </div>
      </div>

      <div className="container hero-foot">
        <ul className="hero-facts" aria-label="Quick facts">
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className="scroll-cue">
          <span>Scroll to explore</span>
          <span className="scroll-cue__line" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
