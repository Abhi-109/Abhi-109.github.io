import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { portfolio } from '../config'
import type { ExpertiseDoor } from '../config'

const DoorScene = lazy(() => import('./doors/DoorScene'))

/** Downloads/parses the 3D chunk ahead of scrolling so doors open without waiting. */
function preloadDoorScene() {
  void import('./doors/DoorScene').catch(() => undefined)
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const SWIPE_THRESHOLD = 38

interface ExpertiseSectionProps {
  dark: boolean
}

interface SceneErrorBoundaryProps {
  children: ReactNode
  onError: () => void
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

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

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

function SceneLoading() {
  return (
    <div className="expertise__loading" role="status">
      <span className="expertise__loading-mark" aria-hidden="true" />
      <span>Opening the doors…</span>
    </div>
  )
}

function DoorFallback({ doors }: { doors: readonly ExpertiseDoor[] }) {
  return (
    <div className="door-fallback">
      {doors.map((door, index) => (
        <article
          key={door.id}
          className="door-fallback__item"
          style={{ '--door-accent': door.color } as CSSProperties}
        >
          <div className="door-fallback__arch" aria-hidden="true">
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3>{door.title}</h3>
          {door.learning ? <span className="door-fallback__tag">Learning now</span> : null}
          <ul>
            {door.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

export function ExpertiseSection({ dark }: ExpertiseSectionProps) {
  const { expertise } = portfolio
  const { doors } = expertise

  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery('(max-width: 980px)')
  const stageRef = useRef<HTMLDivElement>(null)
  const panelSlotRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const suppressClickRef = useRef(false)
  const pressRef = useRef<{ pointerId: number; x: number; y: number; swiped: boolean } | null>(null)

  const sceneReady = useInView(stageRef, { margin: '420px 0px 420px 0px', once: true })
  const sceneActive = useInView(stageRef, { margin: '90px 0px 90px 0px' })

  const [webglSupported, setWebglSupported] = useState<boolean | null>(null)
  const [sceneFailed, setSceneFailed] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [mobileIndex, setMobileIndex] = useState(0)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    setWebglSupported(supportsWebGL())
  }, [])

  // Preload the 3D scene shortly after first paint; the lazy import reuses this.
  useEffect(() => {
    const timer = window.setTimeout(preloadDoorScene, 800)
    return () => window.clearTimeout(timer)
  }, [])

  const selectedIndex = useMemo(
    () => (selectedId ? doors.findIndex((door) => door.id === selectedId) : -1),
    [doors, selectedId],
  )
  const selectedDoor = selectedIndex >= 0 ? doors[selectedIndex] : null
  const hoveredDoor = hoveredIndex !== null ? (doors[hoveredIndex] ?? null) : null
  const canUseScene = webglSupported === true && !sceneFailed
  const showFallback = webglSupported === false || sceneFailed
  const mountScene = canUseScene && sceneReady

  useEffect(() => {
    if (selectedIndex >= 0) setMobileIndex(selectedIndex)
  }, [selectedIndex])

  useEffect(() => {
    if (selectedId !== null || compact) setHoveredIndex(null)
  }, [compact, selectedId])

  useEffect(() => {
    if (!selectedId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedId(null)
        setHoveredIndex(null)
        setAnnouncement('Door closed.')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) return
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true })
    }, 120)
    return () => window.clearTimeout(focusTimer)
  }, [selectedId])

  // On compact screens the panel stacks below the stage, so bring it into view
  // when a door is opened from the text index further down the page.
  useEffect(() => {
    if (!compact || !selectedId) return
    const scrollTimer = window.setTimeout(
      () => {
        panelSlotRef.current?.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'nearest',
        })
      },
      reduceMotion ? 180 : 460,
    )
    return () => window.clearTimeout(scrollTimer)
  }, [compact, reduceMotion, selectedId])

  useEffect(() => {
    if (compact || selectedId || hoveredIndex === null) return
    const previousCursor = document.body.style.cursor
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = previousCursor
    }
  }, [compact, hoveredIndex, selectedId])

  const activateDoor = useCallback(
    (index: number) => {
      const door = doors[index]
      if (!door) return
      setHoveredIndex(null)
      setMobileIndex(index)
      setSelectedId(door.id)
      setAnnouncement(`${door.title} door opened.`)
    },
    [doors],
  )

  const closeDoor = useCallback(() => {
    setSelectedId(null)
    setHoveredIndex(null)
    setAnnouncement('Door closed.')
  }, [])

  const toggleDoorFromIndex = (index: number) => {
    const door = doors[index]
    if (!door) return
    if (selectedId === door.id) closeDoor()
    else activateDoor(index)
  }

  const handleActivate = useCallback(
    (index: number) => {
      if (compact && selectedId === null && index !== mobileIndex) {
        setMobileIndex(index)
        return
      }
      activateDoor(index)
    },
    [activateDoor, compact, mobileIndex, selectedId],
  )

  const goToMobile = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(doors.length - 1, nextIndex))
      setMobileIndex(clamped)
      setHoveredIndex(null)
    },
    [doors.length],
  )

  const onPointerDownCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    suppressClickRef.current = false
    if (!compact || selectedId !== null) {
      pressRef.current = null
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pressRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      swiped: false,
    }
  }

  const onPointerMoveCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const press = pressRef.current
    if (!press || press.pointerId !== event.pointerId) return
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    if (!press.swiped && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      press.swiped = true
    }
  }

  const onPointerUpCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const press = pressRef.current
    if (!press || press.pointerId !== event.pointerId) return
    pressRef.current = null
    if (!press.swiped) return

    const dx = event.clientX - press.x
    if (Math.abs(dx) < SWIPE_THRESHOLD) return

    suppressClickRef.current = true
    window.setTimeout(() => {
      suppressClickRef.current = false
    }, 90)

    if (dx < 0) goToMobile(mobileIndex + 1)
    else goToMobile(mobileIndex - 1)
  }

  const onPointerCancelCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pressRef.current?.pointerId === event.pointerId) pressRef.current = null
  }

  const hintText = compact
    ? expertise.hintCompact
    : hoveredDoor
      ? `Select to open ${hoveredDoor.title}`
      : expertise.hint

  const listVariants: Variants = reduceMotion
    ? { hidden: {}, show: {} }
    : {
        hidden: {},
        show: { transition: { delayChildren: 0.34, staggerChildren: 0.085 } },
      }

  const itemVariants: Variants = reduceMotion
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, x: selectedDoor?.side === 'left' ? 14 : -14 },
        show: {
          opacity: 1,
          x: 0,
          transition: { duration: 0.5, ease: EASE_OUT },
        },
      }

  return (
    <section id="expertise" className="expertise" aria-labelledby="expertise-title">
      <div className="container expertise__header">
        <p className="expertise__eyebrow">
          <span className="expertise__eyebrow-dot" aria-hidden="true" />
          {expertise.eyebrow}
        </p>
        <h2 id="expertise-title" className="expertise__title">
          <span className="expertise__title-line">{expertise.titleLead}</span>{' '}
          <span className="expertise__title-line expertise__title-line--accent">
            {expertise.titleAccent}
          </span>
        </h2>
        <p className="expertise__lede">{expertise.intro}</p>
      </div>

      <div className="expertise__viewport">
        <div
          ref={stageRef}
          className={`expertise__stage${showFallback ? ' is-fallback' : ''}`}
          onPointerDownCapture={onPointerDownCapture}
          onPointerMoveCapture={onPointerMoveCapture}
          onPointerUpCapture={onPointerUpCapture}
          onPointerCancelCapture={onPointerCancelCapture}
        >
          {showFallback ? (
            <DoorFallback doors={doors} />
          ) : mountScene ? (
            <div className="expertise__canvas">
              <SceneErrorBoundary onError={() => setSceneFailed(true)}>
                <Suspense fallback={<SceneLoading />}>
                  <DoorScene
                    doors={doors}
                    selectedIndex={selectedIndex >= 0 ? selectedIndex : null}
                    hoveredIndex={hoveredIndex}
                    mobileIndex={mobileIndex}
                    compact={compact}
                    dark={dark}
                    reduceMotion={Boolean(reduceMotion)}
                    active={sceneActive}
                    onHover={setHoveredIndex}
                    onActivate={handleActivate}
                    suppressClickRef={suppressClickRef}
                  />
                </Suspense>
              </SceneErrorBoundary>
            </div>
          ) : (
            <SceneLoading />
          )}

          {!selectedDoor && !showFallback ? (
            <div className="expertise__hint" aria-hidden="true">
              {hintText}
            </div>
          ) : null}

          {!selectedDoor && compact && !showFallback ? (
            <div className="expertise__pager" aria-label="Browse doors">
              <button
                type="button"
                className="expertise__pager-arrow"
                onClick={() => goToMobile(mobileIndex - 1)}
                disabled={mobileIndex === 0}
                aria-label="Previous door"
              >
                <ChevronLeft size={16} strokeWidth={1.9} aria-hidden="true" />
              </button>
              <div className="expertise__pager-dots">
                {doors.map((door, index) => (
                  <button
                    key={door.id}
                    type="button"
                    className={`expertise__pager-dot${index === mobileIndex ? ' is-active' : ''}`}
                    onClick={() => goToMobile(index)}
                    aria-label={`Show door ${index + 1}: ${door.title}`}
                    aria-current={index === mobileIndex ? 'true' : undefined}
                  >
                    <span aria-hidden="true" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="expertise__pager-arrow"
                onClick={() => goToMobile(mobileIndex + 1)}
                disabled={mobileIndex === doors.length - 1}
                aria-label="Next door"
              >
                <ChevronRight size={16} strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {announcement}
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {selectedDoor ? (
            <motion.div
              key={selectedDoor.id}
              ref={panelSlotRef}
              className={`door-panel-slot door-panel-slot--${selectedDoor.side}`}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              transition={reduceMotion ? { duration: 0.12 } : { duration: 0.36, ease: EASE_OUT }}
            >
              <aside
                className="door-panel"
                style={{ '--door-accent': selectedDoor.color } as CSSProperties}
                aria-labelledby={`door-panel-title-${selectedDoor.id}`}
              >
                <div className="door-panel__top">
                  <span className="door-panel__kicker">
                    Door {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(doors.length).padStart(2, '0')}
                  </span>
                  <span className="door-panel__swatch" aria-hidden="true" />
                  {selectedDoor.learning ? (
                    <span className="door-panel__badge">Learning now</span>
                  ) : null}
                </div>

                <h3 id={`door-panel-title-${selectedDoor.id}`} className="door-panel__title">
                  {selectedDoor.title}
                </h3>

                {selectedDoor.learning ? (
                  <p className="door-panel__note">{expertise.learningNote}</p>
                ) : null}

                <motion.ul
                  className="door-panel__skills"
                  variants={listVariants}
                  initial={reduceMotion ? false : 'hidden'}
                  animate="show"
                >
                  {selectedDoor.skills.map((skill, index) => (
                    <motion.li key={skill} className="door-panel__skill" variants={itemVariants}>
                      <span className="door-panel__skill-index" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{skill}</span>
                    </motion.li>
                  ))}
                </motion.ul>

                <button
                  ref={closeButtonRef}
                  type="button"
                  className="door-panel__close"
                  onClick={closeDoor}
                >
                  <span>Close door</span>
                  <X size={14} strokeWidth={1.9} aria-hidden="true" />
                </button>
              </aside>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="container expertise__index">
        <div className="expertise__index-head">
          <h3>{expertise.indexTitle}</h3>
          <p>{expertise.indexNote}</p>
        </div>

        <div className="door-index">
          {doors.map((door, index) => {
            const isActive = selectedId === door.id
            const titleContent = (
              <>
                <span className="door-index__title">{door.title}</span>
                {canUseScene ? (
                  <span className="door-index__action">
                    {isActive ? 'Close' : 'Open door'}
                    <span aria-hidden="true" className="door-index__action-arrow">
                      ↗
                    </span>
                  </span>
                ) : null}
              </>
            )

            return (
              <article
                key={door.id}
                className={`door-index__item${isActive ? ' is-active' : ''}`}
                style={{ '--door-accent': door.color } as CSSProperties}
              >
                <div className="door-index__meta">
                  <span className="door-index__num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="door-index__swatch" aria-hidden="true" />
                  {door.learning ? <span className="door-index__tag">Learning now</span> : null}
                </div>

                {canUseScene ? (
                  <button
                    type="button"
                    className="door-index__trigger"
                    onClick={() => toggleDoorFromIndex(index)}
                    aria-pressed={isActive}
                    aria-label={
                      isActive
                        ? `Close the ${door.title} door`
                        : `Open the ${door.title} door`
                    }
                  >
                    {titleContent}
                  </button>
                ) : (
                  <div className="door-index__trigger door-index__trigger--static">
                    {titleContent}
                  </div>
                )}

                <ul className="door-index__skills">
                  {door.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
