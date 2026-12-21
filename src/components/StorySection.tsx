import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import type { MotionStyle, MotionValue } from 'framer-motion'
import { Download, MapPin } from 'lucide-react'
import { portfolio } from '../config'
import type { JourneyChapter } from '../config'
import { getLenis } from '../hooks/useSmoothScroll'
import { SectionHeading } from './ui/SectionHeading'
import { PillButton } from './ui/PillButton'

/** The travel scene only runs on wide screens without reduced motion. Below this, the list is plain. */
const SIMPLE_QUERY = '(max-width: 860px)'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** My story: scroll forward through time, one chapter per stage. */
export function StorySection() {
  const { journey, hero } = portfolio
  const { chapters } = journey
  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery(SIMPLE_QUERY)
  const simple = compact || reduceMotion === true
  const hasResume = hero.resume.url.length > 0

  return (
    <section id="story" className="story" aria-labelledby="story-title">
      <div className="container">
        <SectionHeading
          id="story-title"
          eyebrow={journey.eyebrow}
          titleLead={journey.titleLead}
          titleAccent={journey.titleAccent}
          intro={journey.intro}
        />
      </div>

      {simple ? (
        <StorySimple chapters={chapters} />
      ) : (
        <StoryTravel chapters={chapters} hint={journey.scrollHint} />
      )}

      <div className="container story__foot">
        <p className="story__foot-note">{journey.footNote}</p>
        <PillButton
          label={hero.resume.label}
          href={hasResume ? hero.resume.url : undefined}
          disabled={!hasResume}
          download
          icon={<Download size={16} strokeWidth={1.9} />}
          variant="solid"
        />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ travel scene (wide screens) */

function StoryTravel({ chapters, hint }: { chapters: readonly JourneyChapter[]; hint: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })
  const travel = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.5 })

  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = Math.min(chapters.length - 1, Math.max(0, Math.floor(value * chapters.length)))
    setActive((current) => (current === next ? current : next))
  })

  const railFill = useTransform(travel, [0, 1], [0, 1])
  const arcOffset = useTransform(travel, [0, 1], [100, 0])
  const handRotate = useTransform(travel, [0, 1], ['-58deg', '302deg'])

  const jumpTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const top = window.scrollY + track.getBoundingClientRect().top
    const scrollable = track.offsetHeight - window.innerHeight
    // Land in the middle of the chapter's segment so it is fully faded in.
    const target = top + ((index + 0.5) / chapters.length) * Math.max(0, scrollable)
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.25 })
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' })
    }
  }

  return (
    <div
      ref={trackRef}
      className="story-travel"
      style={{ height: `calc(${chapters.length * 100}vh)` }}
    >
      <div className="story-travel__stage">
        <div className="container story-travel__inner">
          <nav className="story-rail" aria-label="Timeline — jump to a chapter">
            <p className="story-rail__label">Timeline</p>
            <div className="story-rail__body">
              <span className="story-rail__line" aria-hidden="true" />
              <motion.span className="story-rail__fill" aria-hidden="true" style={{ scaleY: railFill }} />
              <ol className="story-rail__list">
                {chapters.map((chapter, index) => {
                  const isActive = index === active
                  const isPast = index < active
                  return (
                    <li key={chapter.id} className="story-rail__item">
                      <button
                        type="button"
                        className={`story-rail__btn${isActive ? ' is-active' : ''}${isPast ? ' is-past' : ''}`}
                        style={{ '--chapter-accent': chapter.accent } as CSSProperties}
                        aria-current={isActive ? 'step' : undefined}
                        aria-label={`${chapter.year}: ${chapter.title}`}
                        onClick={() => jumpTo(index)}
                      >
                        <span className="story-rail__dot" aria-hidden="true" />
                        <span className="story-rail__year">{chapter.year}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
            <p className="story-rail__hint" aria-hidden="true">
              <span className="story-rail__hint-line" />
              {hint}
            </p>
          </nav>

          <div className="story-copy">
            {chapters.map((chapter, index) => (
              <StoryChapter
                key={chapter.id}
                chapter={chapter}
                index={index}
                total={chapters.length}
                progress={scrollYProgress}
                active={index === active}
              />
            ))}
          </div>

          <div className="story-dial" aria-hidden="true">
            <svg viewBox="0 0 480 480" className="story-dial__svg" focusable="false">
              <defs>
                <radialGradient id="story-orb" cx="50%" cy="42%" r="62%">
                  <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.96" />
                  <stop offset="30%" stopColor="#e5a866" stopOpacity="0.78" />
                  <stop offset="62%" stopColor="#c98a4b" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#c98a4b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="story-arc" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4fa8a0" />
                  <stop offset="100%" stopColor="#c98a4b" />
                </linearGradient>
              </defs>

              <circle cx="240" cy="240" r="226" fill="none" stroke="rgba(242,240,234,0.08)" strokeWidth="1" />

              <g className="story-dial__spin">
                <circle
                  cx="240"
                  cy="240"
                  r="210"
                  fill="none"
                  stroke="#c98a4b"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                  strokeDasharray="2 11"
                />
                <circle cx="240" cy="30" r="9" fill="#4fa8a0" opacity="0.22" />
                <circle cx="240" cy="30" r="4" fill="#4fa8a0" />
              </g>

              <g className="story-dial__spin story-dial__spin--rev">
                <circle
                  cx="240"
                  cy="240"
                  r="164"
                  fill="none"
                  stroke="#4fa8a0"
                  strokeOpacity="0.42"
                  strokeWidth="1.2"
                  strokeDasharray="1 13"
                />
                <circle cx="240" cy="404" r="7" fill="#c98a4b" opacity="0.22" />
                <circle cx="240" cy="404" r="3.2" fill="#c98a4b" />
              </g>

              <circle cx="240" cy="240" r="186" fill="none" stroke="rgba(242,240,234,0.09)" strokeWidth="1" />
              <motion.circle
                cx="240"
                cy="240"
                r="186"
                fill="none"
                stroke="url(#story-arc)"
                strokeWidth="2.4"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={100}
                transform="rotate(-90 240 240)"
                style={{ strokeDashoffset: arcOffset }}
              />

              <circle cx="240" cy="240" r="104" fill="url(#story-orb)" />
              <circle cx="240" cy="240" r="104" fill="none" stroke="rgba(255,246,230,0.2)" strokeWidth="1" />

              <g className="story-dial__ticks">
                {Array.from({ length: 12 }, (_, tick) => (
                  <line
                    key={tick}
                    x1="240"
                    y1="124"
                    x2="240"
                    y2={tick % 3 === 0 ? 112 : 117}
                    stroke="rgba(255,246,230,0.42)"
                    strokeWidth={tick % 3 === 0 ? 1.6 : 1}
                    transform={`rotate(${tick * 30} 240 240)`}
                  />
                ))}
              </g>

              <motion.g
                className="story-dial__hand"
                style={{ rotate: handRotate, transformOrigin: '240px 240px', transformBox: 'view-box' }}
              >
                <line x1="240" y1="240" x2="240" y2="146" stroke="#fff3df" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
                <circle cx="240" cy="146" r="5.5" fill="#fff3df" />
                <circle cx="240" cy="146" r="11" fill="#c98a4b" opacity="0.28" />
              </motion.g>

              {[
                [78, 132, 1.8, '#f0c18e', 0.7],
                [410, 96, 2.2, '#8fded6', 0.65],
                [430, 320, 1.5, '#f0c18e', 0.6],
                [62, 356, 1.4, '#8fded6', 0.55],
                [146, 52, 1.2, '#f2f0ea', 0.45],
                [356, 436, 1.6, '#8fded6', 0.5],
                [104, 434, 1.1, '#f0c18e', 0.5],
                [388, 52, 1.2, '#f2f0ea', 0.4],
              ].map(([cx, cy, r, fill, opacity], index) => (
                <circle
                  key={index}
                  cx={String(cx)}
                  cy={String(cy)}
                  r={String(r)}
                  fill={String(fill)}
                  opacity={String(opacity)}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

interface StoryChapterProps {
  chapter: JourneyChapter
  index: number
  total: number
  progress: MotionValue<number>
  active: boolean
}

function StoryChapter({ chapter, index, total, progress, active }: StoryChapterProps) {
  const segmentStart = index / total
  const segmentEnd = (index + 1) / total
  const fade = 0.045
  const isFirst = index === 0
  const isLast = index === total - 1

  const opacity = useTransform(
    progress,
    isFirst
      ? [0, segmentEnd - fade, segmentEnd + fade]
      : isLast
        ? [segmentStart - fade, segmentStart + fade, 1]
        : [segmentStart - fade, segmentStart + fade, segmentEnd - fade, segmentEnd + fade],
    isFirst ? [1, 1, 0] : isLast ? [0, 1, 1] : [0, 1, 1, 0],
  )
  const y = useTransform(progress, [segmentStart, segmentEnd], [26, -26])

  return (
    <motion.article
      className={`story-chapter${active ? ' is-active' : ''}`}
      style={{
        '--chapter-accent': chapter.accent,
        opacity,
        y,
      } as MotionStyle}
      aria-labelledby={`story-chapter-${chapter.id}`}
    >
      <p className="story-chapter__kicker">
        <span className="story-chapter__kicker-dot" aria-hidden="true" />
        {chapter.kicker}
      </p>
      <p className="story-chapter__year">{chapter.year}</p>
      <p className="story-chapter__place">
        <MapPin size={14} strokeWidth={1.9} aria-hidden="true" />
        {chapter.place}
      </p>
      <h3 id={`story-chapter-${chapter.id}`} className="story-chapter__title">
        {chapter.title}
      </h3>
      <p className="story-chapter__body">{chapter.body}</p>
    </motion.article>
  )
}

/* ------------------------------------------------------------------ simple list (phones, reduced motion) */

function StorySimple({ chapters }: { chapters: readonly JourneyChapter[] }) {
  return (
    <ol className="container story-simple">
      {chapters.map((chapter) => (
        <li
          key={chapter.id}
          className="story-simple__item"
          style={{ '--chapter-accent': chapter.accent } as CSSProperties}
        >
          <span className="story-simple__marker" aria-hidden="true" />
          <article className="story-simple__card">
            <div className="story-simple__meta">
              <span className="story-simple__year">{chapter.year}</span>
              <span className="story-simple__place">
                <MapPin size={13} strokeWidth={1.9} aria-hidden="true" />
                {chapter.place}
              </span>
            </div>
            <p className="story-simple__kicker">{chapter.kicker}</p>
            <h3 className="story-simple__title">{chapter.title}</h3>
            <p className="story-simple__body">{chapter.body}</p>
          </article>
        </li>
      ))}
    </ol>
  )
}
