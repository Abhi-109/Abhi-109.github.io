import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { portfolio } from '../config'
import type { RoomTheme } from '../hooks/useRoomTheme'

interface ThemePullCordProps {
  theme: RoomTheme
  onToggle: () => void
}

interface VeilState {
  id: number
  to: RoomTheme
}

const BASE_PULL = 10
const MAX_PULL = 64
const VEIL_LIFETIME_MS = 1100

const swingSpring = {
  type: 'spring',
  stiffness: 44,
  damping: 3.1,
  mass: 0.9,
  restDelta: 0.02,
  restSpeed: 0.5,
} as const

function useCordClick(enabled: boolean) {
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    return () => {
      const context = audioRef.current
      audioRef.current = null
      if (context && context.state !== 'closed') {
        void context.close().catch(() => undefined)
      }
    }
  }, [])

  return useCallback(() => {
    if (!enabled || typeof window.AudioContext === 'undefined') return

    try {
      const context = audioRef.current ?? new window.AudioContext()
      audioRef.current = context
      if (context.state === 'suspended') void context.resume()

      const now = context.currentTime

      // A short filtered noise tick plus a soft wooden thump: a muted pull-switch click.
      const noiseBuffer = context.createBuffer(
        1,
        Math.max(1, Math.floor(context.sampleRate * 0.055)),
        context.sampleRate,
      )
      const channel = noiseBuffer.getChannelData(0)
      for (let index = 0; index < channel.length; index += 1) {
        const decay = 1 - index / channel.length
        channel[index] = (Math.random() * 2 - 1) * Math.pow(decay, 6)
      }

      const noise = context.createBufferSource()
      noise.buffer = noiseBuffer
      const band = context.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.setValueAtTime(2100, now)
      band.Q.setValueAtTime(1.1, now)
      const noiseGain = context.createGain()
      noiseGain.gain.setValueAtTime(0.0001, now)
      noiseGain.gain.exponentialRampToValueAtTime(0.07, now + 0.004)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)
      noise.connect(band).connect(noiseGain).connect(context.destination)
      noise.start(now)
      noise.stop(now + 0.09)

      const thump = context.createOscillator()
      thump.type = 'sine'
      thump.frequency.setValueAtTime(185, now)
      thump.frequency.exponentialRampToValueAtTime(92, now + 0.055)
      const thumpGain = context.createGain()
      thumpGain.gain.setValueAtTime(0.0001, now)
      thumpGain.gain.exponentialRampToValueAtTime(0.05, now + 0.006)
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
      thump.connect(thumpGain).connect(context.destination)
      thump.start(now)
      thump.stop(now + 0.12)
    } catch {
      // Audio is a progressive enhancement — the switch works silently if unavailable.
    }
  }, [enabled])
}

function WoodenBead() {
  return (
    <svg viewBox="0 0 30 46" focusable="false">
      <defs>
        <linearGradient id="cord-wood" x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#e0b07b" />
          <stop offset="0.28" stopColor="#b27543" />
          <stop offset="0.62" stopColor="#7e4b28" />
          <stop offset="1" stopColor="#432412" />
        </linearGradient>
        <radialGradient id="cord-wood-light" cx="0.3" cy="0.27" r="0.68">
          <stop offset="0" stopColor="#ffe0b6" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#f2c18c" stopOpacity="0.08" />
          <stop offset="1" stopColor="#2a1409" stopOpacity="0.28" />
        </radialGradient>
        <linearGradient id="cord-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0dfba" />
          <stop offset="0.45" stopColor="#c3a477" />
          <stop offset="1" stopColor="#7c6238" />
        </linearGradient>
      </defs>

      <path
        d="M15 3c1.2 0 2 2.8 2.8 6.2 1.2 4.8 7.6 9 9 16.8 1.6 8.6-2.7 16-11.8 16S1.6 34.6 3.2 26c1.4-7.8 7.8-12 9-16.8C13 5.8 13.8 3 15 3Z"
        fill="url(#cord-wood)"
      />
      <path
        d="M15 3c1.2 0 2 2.8 2.8 6.2 1.2 4.8 7.6 9 9 16.8 1.6 8.6-2.7 16-11.8 16S1.6 34.6 3.2 26c1.4-7.8 7.8-12 9-16.8C13 5.8 13.8 3 15 3Z"
        fill="url(#cord-wood-light)"
      />

      <g fill="none" strokeLinecap="round">
        <path
          d="M10.6 19.5c2.4 3.8 2.9 9.4 1 15.6M15.2 17.5c2.8 4.6 3.4 11.2 1.3 18.9M19.4 19.8c1.4 3.1 1.8 6.7 1.2 10.2"
          stroke="#2b1409"
          strokeWidth="0.65"
          opacity="0.36"
        />
        <path
          d="M8.2 27.2c.2-3.4 1.8-6.4 4.2-8.8"
          stroke="#ffe1b8"
          strokeWidth="0.8"
          opacity="0.32"
        />
      </g>

      <rect x="12.2" y="1.6" width="5.6" height="5.2" rx="1.7" fill="url(#cord-brass)" />
      <rect x="13.5" y="1" width="3" height="3.4" rx="1.3" fill="#3a2a18" opacity="0.85" />
    </svg>
  )
}

export function ThemePullCord({ theme, onToggle }: ThemePullCordProps) {
  const reduceMotion = useReducedMotion()
  const playClick = useCordClick(portfolio.pullCord.clickSound)

  const angle = useMotionValue(0)
  const stretchTarget = useMotionValue(0)
  const stretch = useSpring(stretchTarget, { stiffness: 360, damping: 13, mass: 0.7 })
  const cordHeight = useTransform(
    stretch,
    (value) => `calc(var(--cord-rest) + ${Math.max(0, value).toFixed(2)}px)`,
  )

  const pointerRef = useRef<{ id: number; startY: number } | null>(null)
  const swingSignRef = useRef(1)
  const veilIdRef = useRef(0)
  const [pulling, setPulling] = useState(false)
  const [veil, setVeil] = useState<VeilState | null>(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => () => angle.stop(), [angle])

  useEffect(() => {
    if (!veil) return
    const timer = window.setTimeout(() => {
      setVeil((current) => (current && current.id === veil.id ? null : current))
    }, VEIL_LIFETIME_MS)
    return () => window.clearTimeout(timer)
  }, [veil])

  const kick = useCallback(
    (velocity: number) => {
      if (reduceMotion) return
      angle.stop()
      animate(angle, 0, { ...swingSpring, velocity })
    },
    [angle, reduceMotion],
  )

  const triggerToggle = useCallback(
    (pullDistance: number) => {
      const nextTheme: RoomTheme = theme === 'dark' ? 'light' : 'dark'

      if (!reduceMotion) {
        swingSignRef.current *= -1
        kick((95 + Math.min(pullDistance, MAX_PULL) * 1.35) * swingSignRef.current)
        veilIdRef.current += 1
        setVeil({ id: veilIdRef.current, to: nextTheme })
      }

      playClick()
      setAnnouncement(
        nextTheme === 'dark' ? 'Lights off. Dark room on.' : 'Lights on. Daylight on.',
      )
      onToggle()
    },
    [kick, onToggle, playClick, reduceMotion, theme],
  )

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (pointerRef.current) return

    pointerRef.current = { id: event.pointerId, startY: event.clientY }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is not available in every embedded browser.
    }
    setPulling(true)
    if (!reduceMotion) stretchTarget.set(BASE_PULL)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const pointer = pointerRef.current
    if (!pointer || pointer.id !== event.pointerId || reduceMotion) return

    const distance = Math.max(0, Math.min(MAX_PULL, event.clientY - pointer.startY))
    stretchTarget.set(BASE_PULL + distance * 0.92)
  }

  const releasePointerCapture = (event: ReactPointerEvent<HTMLButtonElement>) => {
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Nothing to release if capture was never granted.
    }
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const pointer = pointerRef.current
    if (!pointer || pointer.id !== event.pointerId) return

    pointerRef.current = null
    setPulling(false)
    stretchTarget.set(0)
    releasePointerCapture(event)

    const distance = Math.max(0, Math.min(MAX_PULL, event.clientY - pointer.startY))
    triggerToggle(BASE_PULL + distance)
  }

  const handlePointerCancel = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const pointer = pointerRef.current
    if (!pointer || pointer.id !== event.pointerId) return

    pointerRef.current = null
    setPulling(false)
    stretchTarget.set(0)
    releasePointerCapture(event)
  }

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    // Keyboard and assistive-technology activations have detail === 0.
    // Pointer activations were already handled on pointerup.
    if (event.detail === 0) {
      triggerToggle(BASE_PULL + 6)
    } else {
      event.preventDefault()
    }
  }

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || reduceMotion || pointerRef.current) return
    swingSignRef.current *= -1
    kick(46 * swingSignRef.current)
  }

  const nextAction = theme === 'dark' ? 'Turn the lights on' : 'Turn the lights off'

  return (
    <>
      {veil ? (
        <span key={veil.id} className={`room-veil room-veil--to-${veil.to}`} aria-hidden="true" />
      ) : null}

      <div className="pull-cord">
        <span className="pull-cord__mount" aria-hidden="true" />
        <motion.button
          type="button"
          className={`pull-cord__control${pulling ? ' is-pulling' : ''}`}
          style={{ rotate: reduceMotion ? 0 : angle }}
          aria-label={nextAction}
          aria-pressed={theme === 'dark'}
          title={nextAction}
          onPointerEnter={handlePointerEnter}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onClick={handleClick}
        >
          <motion.span
            className="pull-cord__cord"
            style={{ height: reduceMotion ? undefined : cordHeight }}
            aria-hidden="true"
          />
          <span className="pull-cord__bead" aria-hidden="true">
            <WoodenBead />
          </span>
        </motion.button>
      </div>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </>
  )
}
