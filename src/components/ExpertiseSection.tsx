import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
} from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { portfolio } from '../config'
import type { ExpertiseDoor } from '../config'
import { hideWarmVeil, showWarmVeil } from '../lib/warmVeil'

const DoorScene = lazy(() => import('./doors/DoorScene'))

/** Downloads/parses the 3D chunk ahead of scrolling so the doors are ready without waiting. */
function preloadDoorScene() {
  void import('./doors/DoorScene').catch(() => undefined)
}

const SWIPE_THRESHOLD = 38
/** Camera dolly and leaf swing, then a warm veil fades in, the route changes and the veil fades out. */
const DOLLY_MS = 660
const VEIL_FADE_IN_MS = 100
const VEIL_FADE_OUT_MS = 260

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
          <Link className="door-fallback__open" to={`/expertise/${door.id}`}>
            <span>Open page</span>
            <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
          </Link>
        </article>
      ))}
    </div>
  )
}

interface DoorCardProps {
  door: ExpertiseDoor
  index: number
  total: number
  hint: string
  overlay?: boolean
  openLabel?: string
  onOpen?: () => void
  onClose?: () => void
  elementRef?: RefObject<HTMLDivElement | null>
}

/** Compact door summary: title, up to five skills and the line that leads to the door page. */
function DoorCard({
  door,
  index,
  total,
  hint,
  overlay = false,
  openLabel,
  onOpen,
  onClose,
  elementRef,
}: DoorCardProps) {
  const skills = door.skills.slice(0, 5)

  return (
    <div
      ref={elementRef}
      className={`door-card${overlay ? ' door-card--overlay' : ' door-card--inline'}`}
      style={{ '--door-accent': door.color } as CSSProperties}
    >
      <div className="door-card__top">
        <span className="door-card__kicker">
          Door {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="door-card__swatch" aria-hidden="true" />
        {onClose ? (
          <button
            type="button"
            className="door-card__close"
            onClick={onClose}
            aria-label={`Close the ${door.title} preview`}
          >
            <X size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <h3 className="door-card__title">{door.title}</h3>

      <ul className="door-card__skills" aria-label={`${door.title} skills`}>
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <p className="door-card__hint">{hint}</p>

      {openLabel && onOpen ? (
        <button type="button" className="door-card__open" onClick={onOpen}>
          <span>{openLabel}</span>
          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

export function ExpertiseSection({ dark }: ExpertiseSectionProps) {
  const { expertise } = portfolio
  const { doors } = expertise
  const navigate = useNavigate()

  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery('(max-width: 980px)')
  // Touch-first screens get the inline card with an explicit "Open page" button.
  const coarse = useMediaQuery('(hover: none)')
  const inlineCard = compact || coarse

  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const hitRefs = useRef<Array<HTMLButtonElement | null>>([])
  const pressRef = useRef<{ pointerId: number; x: number; y: number; swiped: boolean } | null>(null)
  const suppressClickRef = useRef(false)
  const lastPointerTypeRef = useRef<string>('mouse')
  const openingRef = useRef(false)

  const sceneReady = useInView(stageRef, { margin: '420px 0px 420px 0px', once: true })
  const sceneActive = useInView(stageRef, { margin: '90px 0px 90px 0px' })

  const [webglSupported, setWebglSupported] = useState<boolean | null>(null)
  const [sceneFailed, setSceneFailed] = useState(false)
  const [compactIndex, setCompactIndex] = useState(0)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null)
  const [openingIndex, setOpeningIndex] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    setWebglSupported(supportsWebGL())
  }, [])

  // Preload the 3D scene shortly after first paint; the lazy import reuses this.
  useEffect(() => {
    const timer = window.setTimeout(preloadDoorScene, 800)
    return () => window.clearTimeout(timer)
  }, [])

  // Layout or pointer changes start from a clean preview state.
  useEffect(() => {
    setHoverIndex(null)
    setFocusIndex(null)
    setPinnedIndex(null)
  }, [compact, coarse])

  const canUseScene = webglSupported === true && !sceneFailed
  const showFallback = webglSupported === false || sceneFailed
  const mountScene = canUseScene && sceneReady

  // Opening wins, then pointer hover, then keyboard focus, then a pinned touch preview.
  const previewIndex = openingIndex ?? hoverIndex ?? focusIndex ?? pinnedIndex
  const cardDoor =
    previewIndex !== null && openingIndex === null ? (doors[previewIndex] ?? null) : null

  const requestOpen = useCallback(
    (index: number) => {
      if (openingRef.current) return
      const door = doors[index]
      if (!door) return
      openingRef.current = true

      setOpeningIndex(index)
      setHoverIndex(null)
      setFocusIndex(null)
      setPinnedIndex(null)
      setAnnouncement(`Opening the ${door.title} door.`)
    },
    [doors],
  )

  // Dolly in and swing the leaf, fade a warm veil in, route to the door page, fade the veil out.
  // Reduced motion skips the camera move and the veil, and goes straight to the page.
  useEffect(() => {
    if (openingIndex === null) return
    const door = doors[openingIndex]
    if (!door) return

    if (reduceMotion) {
      navigate(`/expertise/${door.id}`)
      return
    }

    let veilShown = false
    let navigated = false
    const veilTimer = window.setTimeout(() => {
      veilShown = true
      showWarmVeil(VEIL_FADE_IN_MS)
    }, DOLLY_MS)
    const goTimer = window.setTimeout(() => {
      navigated = true
      navigate(`/expertise/${door.id}`)
      hideWarmVeil(VEIL_FADE_OUT_MS)
    }, DOLLY_MS + VEIL_FADE_IN_MS)

    return () => {
      window.clearTimeout(veilTimer)
      window.clearTimeout(goTimer)
      if (veilShown && !navigated) hideWarmVeil(120)
    }
  }, [doors, navigate, openingIndex, reduceMotion])

  const dismissPreview = useCallback(() => {
    setHoverIndex(null)
    setFocusIndex(null)
    setPinnedIndex(null)
    setAnnouncement('Door preview closed.')
  }, [])

  // Escape closes a pinned or focused preview and returns focus to the page.
  useEffect(() => {
    if (pinnedIndex === null && focusIndex === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const active = document.activeElement
      if (active instanceof HTMLElement && active.classList.contains('door-hit')) active.blur()
      setHoverIndex(null)
      setFocusIndex(null)
      setPinnedIndex(null)
      setAnnouncement('Door preview closed.')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [focusIndex, pinnedIndex])

  // Place the hover/focus card inside the previewed door's column, at the foot of the stage,
  // so it never covers a neighbouring door. It follows the door as the camera eases.
  useEffect(() => {
    if (inlineCard || previewIndex === null || cardDoor === null) return
    let frame = 0

    const place = () => {
      const stage = stageRef.current
      const card = cardRef.current
      const hit = hitRefs.current[previewIndex]?.getBoundingClientRect()
      if (stage && card && hit && hit.width > 0) {
        const stageRect = stage.getBoundingClientRect()
        const left = hit.left - stageRect.left
        const right = hit.right - stageRect.left

        const previous = hitRefs.current[previewIndex - 1]?.getBoundingClientRect()
        const next = hitRefs.current[previewIndex + 1]?.getBoundingClientRect()
        const gap = 10
        const boundLeft =
          previous && previous.width > 0 ? (previous.right - stageRect.left + left) / 2 : 8
        const boundRight =
          next && next.width > 0 ? (right + (next.left - stageRect.left)) / 2 : stageRect.width - 8

        const maxWidth = Math.max(140, boundRight - boundLeft - gap * 2)
        const width = Math.min(238, maxWidth)
        card.style.width = `${width.toFixed(1)}px`

        const cardHeight = card.offsetHeight
        const centre = (left + right) / 2
        const x = Math.max(boundLeft + gap, Math.min(boundRight - gap - width, centre - width / 2))
        const y = Math.max(10, stageRect.height - cardHeight - 16)

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        card.style.opacity = '1'
      }
      frame = window.requestAnimationFrame(place)
    }

    frame = window.requestAnimationFrame(place)
    return () => window.cancelAnimationFrame(frame)
  }, [cardDoor, inlineCard, previewIndex])

  const goToCompact = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(doors.length - 1, nextIndex))
      setCompactIndex(clamped)
      setPinnedIndex(null)
      const door = doors[clamped]
      if (door) setAnnouncement(`Door ${clamped + 1} of ${doors.length}: ${door.title}.`)
    },
    [doors],
  )

  const handleDoorEnter = (event: ReactPointerEvent<HTMLButtonElement>, index: number) => {
    if (event.pointerType === 'touch' || openingRef.current) return
    setHoverIndex(index)
  }

  const handleDoorLeave = (event: ReactPointerEvent<HTMLButtonElement>, index: number) => {
    if (event.pointerType === 'touch') return
    setHoverIndex((current) => (current === index ? null : current))
  }

  const handleDoorFocus = (index: number) => {
    if (openingRef.current) return
    setFocusIndex(index)
    if (compact) {
      setPinnedIndex(null)
      setCompactIndex(index)
    }
  }

  const handleDoorBlur = (index: number) => {
    setFocusIndex((current) => (current === index ? null : current))
  }

  const handleDoorClick = (event: ReactMouseEvent<HTMLButtonElement>, index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (openingRef.current) return
    const door = doors[index]
    if (!door) return

    // Keyboard Enter / Space on a focused door opens its page.
    if (event.detail === 0) {
      requestOpen(index)
      return
    }

    if (coarse && lastPointerTypeRef.current !== 'mouse') {
      // Touch or pen: the first tap shows the card, a second tap on the same door opens it.
      if (pinnedIndex === index) {
        requestOpen(index)
        return
      }
      setPinnedIndex(index)
      setFocusIndex(null)
      setHoverIndex(null)
      if (compact) setCompactIndex(index)
      setAnnouncement(`${door.title} preview. Use Open page or tap the door again to open it.`)
      return
    }

    requestOpen(index)
  }

  const onPointerDownCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType || 'mouse'
    suppressClickRef.current = false
    if (!compact || openingRef.current) {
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
    }, 140)

    if (dx < 0) goToCompact(compactIndex + 1)
    else goToCompact(compactIndex - 1)
  }

  const onPointerCancelCapture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pressRef.current?.pointerId === event.pointerId) pressRef.current = null
  }

  const hintText = compact ? expertise.hintCompact : expertise.hint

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
                    compact={compact}
                    compactIndex={compactIndex}
                    previewIndex={previewIndex}
                    openingIndex={openingIndex}
                    dark={dark}
                    reduceMotion={Boolean(reduceMotion)}
                    active={sceneActive}
                    hitRefs={hitRefs}
                  />
                </Suspense>
              </SceneErrorBoundary>
            </div>
          ) : (
            <SceneLoading />
          )}

          {/* Invisible buttons sit over each projected arch: hover, focus, click and tap all live here. */}
          {mountScene && !showFallback ? (
            <div className="expertise__hits">
              {doors.map((door, index) => (
                <button
                  key={door.id}
                  ref={(node) => {
                    hitRefs.current[index] = node
                  }}
                  type="button"
                  className="door-hit"
                  aria-label={`${door.title}: open door page`}
                  onPointerEnter={(event) => handleDoorEnter(event, index)}
                  onPointerLeave={(event) => handleDoorLeave(event, index)}
                  onFocus={() => handleDoorFocus(index)}
                  onBlur={() => handleDoorBlur(index)}
                  onClick={(event) => handleDoorClick(event, index)}
                />
              ))}
            </div>
          ) : null}

          {mountScene && !showFallback && previewIndex === null && openingIndex === null ? (
            <div className="expertise__hint" aria-hidden="true">
              {hintText}
            </div>
          ) : null}

          {cardDoor && previewIndex !== null && !inlineCard ? (
            <DoorCard
              key={cardDoor.id}
              elementRef={cardRef}
              door={cardDoor}
              index={previewIndex}
              total={doors.length}
              hint={expertise.cardHint}
              overlay
            />
          ) : null}

          {compact && mountScene && openingIndex === null ? (
            <div className="expertise__pager" aria-label="Browse doors">
              <button
                type="button"
                className="expertise__pager-arrow"
                onClick={() => goToCompact(compactIndex - 1)}
                disabled={compactIndex === 0}
                aria-label="Previous door"
              >
                <ChevronLeft size={16} strokeWidth={1.9} aria-hidden="true" />
              </button>
              <div className="expertise__pager-dots">
                {doors.map((door, index) => (
                  <button
                    key={door.id}
                    type="button"
                    className={`expertise__pager-dot${index === compactIndex ? ' is-active' : ''}`}
                    onClick={() => goToCompact(index)}
                    aria-label={`Show door ${index + 1}: ${door.title}`}
                    aria-current={index === compactIndex ? 'true' : undefined}
                  >
                    <span aria-hidden="true" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="expertise__pager-arrow"
                onClick={() => goToCompact(compactIndex + 1)}
                disabled={compactIndex === doors.length - 1}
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

        {cardDoor && previewIndex !== null && inlineCard ? (
          <div className="expertise__card-slot">
            <DoorCard
              key={cardDoor.id}
              door={cardDoor}
              index={previewIndex}
              total={doors.length}
              hint={expertise.cardHint}
              openLabel={expertise.cardOpenLabel}
              onOpen={() => requestOpen(previewIndex)}
              onClose={dismissPreview}
            />
          </div>
        ) : null}
      </div>

      <div className="container expertise__index">
        <div className="expertise__index-head">
          <h3>{expertise.indexTitle}</h3>
          <p>{expertise.indexNote}</p>
        </div>

        <div className="door-index">
          {doors.map((door, index) => (
            <article
              key={door.id}
              className="door-index__item"
              style={{ '--door-accent': door.color } as CSSProperties}
            >
              <div className="door-index__meta">
                <span className="door-index__num">{String(index + 1).padStart(2, '0')}</span>
                <span className="door-index__swatch" aria-hidden="true" />
                {door.learning ? <span className="door-index__tag">Learning now</span> : null}
              </div>

              <Link
                className="door-index__trigger"
                to={`/expertise/${door.id}`}
                aria-label={`Open the ${door.title} page`}
              >
                <span className="door-index__title">{door.title}</span>
                <span className="door-index__action">
                  {expertise.cardOpenLabel}
                  <span aria-hidden="true" className="door-index__action-arrow">
                    ↗
                  </span>
                </span>
              </Link>

              <ul className="door-index__skills">
                {door.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
