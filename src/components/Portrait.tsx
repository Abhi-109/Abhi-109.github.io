import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { portfolio } from '../config'

/** Lower is smoother for the position trail; 0.12–0.18 gives a soft follow. */
const POSITION_LERP = 0.16
const FADE_LERP = 0.14
const REST_SCALE = 0.62

interface RevealState {
  x: number
  y: number
  alpha: number
  scale: number
}

/**
 * The hero portrait. The figure never moves: a grayscale cutout sits under a full-colour copy
 * that is revealed only inside a soft circular mask that follows the pointer (or a finger drag).
 * With reduced motion the colour copy is shown whole, with no mask and no listeners.
 */
export function Portrait() {
  const { portrait } = portfolio
  const reduceMotion = useReducedMotion()
  const figureRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (reduceMotion || !portrait.src) return
    const figure = figureRef.current
    if (!figure) return

    const state: RevealState = { x: 0, y: 0, alpha: 0, scale: REST_SCALE }
    const target: RevealState & { snap: boolean } = {
      x: 0,
      y: 0,
      alpha: 0,
      scale: REST_SCALE,
      snap: false,
    }
    let frame: number | null = null
    let activeTouch: number | null = null

    const apply = () => {
      figure.style.setProperty('--reveal-x', `${state.x.toFixed(1)}px`)
      figure.style.setProperty('--reveal-y', `${state.y.toFixed(1)}px`)
      figure.style.setProperty('--reveal-scale', state.scale.toFixed(3))
      figure.style.setProperty('--reveal-opacity', state.alpha.toFixed(3))
    }

    const tick = () => {
      frame = null
      if (target.snap) {
        state.x = target.x
        state.y = target.y
        target.snap = false
      }

      state.x += (target.x - state.x) * POSITION_LERP
      state.y += (target.y - state.y) * POSITION_LERP
      state.alpha += (target.alpha - state.alpha) * FADE_LERP
      state.scale += (target.scale - state.scale) * FADE_LERP

      const settled =
        Math.abs(target.x - state.x) < 0.15 &&
        Math.abs(target.y - state.y) < 0.15 &&
        Math.abs(target.alpha - state.alpha) < 0.002 &&
        Math.abs(target.scale - state.scale) < 0.002

      if (settled) {
        // End on exact targets so the resting colour layer is fully hidden.
        state.x = target.x
        state.y = target.y
        state.alpha = target.alpha
        state.scale = target.scale
        apply()
        return
      }

      apply()
      frame = window.requestAnimationFrame(tick)
    }

    const requestFrame = () => {
      if (frame === null) frame = window.requestAnimationFrame(tick)
    }

    const aim = (event: PointerEvent) => {
      const rect = figure.getBoundingClientRect()
      target.x = Math.min(rect.width, Math.max(0, event.clientX - rect.left))
      target.y = Math.min(rect.height, Math.max(0, event.clientY - rect.top))
    }

    const showAt = (event: PointerEvent) => {
      aim(event)
      target.alpha = 1
      target.scale = 1
      // Fade in at the pointer instead of sliding in from the last resting spot.
      target.snap = state.alpha < 0.12
      requestFrame()
    }

    const hide = () => {
      target.alpha = 0
      target.scale = REST_SCALE
      requestFrame()
    }

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      showAt(event)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        if (activeTouch !== event.pointerId) return
      }
      aim(event)
      target.alpha = 1
      target.scale = 1
      requestFrame()
    }

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || activeTouch === event.pointerId) return
      hide()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return
      activeTouch = event.pointerId
      try {
        figure.setPointerCapture(event.pointerId)
      } catch {
        // Capture can be unavailable in embedded browsers; a plain drag still works.
      }
      showAt(event)
    }

    const onTouchEnd = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || activeTouch !== event.pointerId) return
      activeTouch = null
      hide()
    }

    figure.addEventListener('pointerenter', onPointerEnter)
    figure.addEventListener('pointermove', onPointerMove)
    figure.addEventListener('pointerleave', onPointerLeave)
    figure.addEventListener('pointerdown', onPointerDown)
    figure.addEventListener('pointerup', onTouchEnd)
    figure.addEventListener('pointercancel', onTouchEnd)

    return () => {
      figure.removeEventListener('pointerenter', onPointerEnter)
      figure.removeEventListener('pointermove', onPointerMove)
      figure.removeEventListener('pointerleave', onPointerLeave)
      figure.removeEventListener('pointerdown', onPointerDown)
      figure.removeEventListener('pointerup', onTouchEnd)
      figure.removeEventListener('pointercancel', onTouchEnd)
      if (frame !== null) window.cancelAnimationFrame(frame)
      activeTouch = null
      figure.style.removeProperty('--reveal-x')
      figure.style.removeProperty('--reveal-y')
      figure.style.removeProperty('--reveal-scale')
      figure.style.removeProperty('--reveal-opacity')
    }
  }, [portrait.src, reduceMotion])

  if (portrait.src) {
    return (
      <figure ref={figureRef} className="portrait portrait--image">
        <img
          className="portrait__img portrait__img--mono"
          src={portrait.src}
          alt=""
          aria-hidden="true"
          width={613}
          height={1030}
          draggable={false}
          decoding="async"
        />
        <img
          className="portrait__img portrait__img--colour"
          src={portrait.src}
          alt={portrait.alt}
          width={613}
          height={1030}
          draggable={false}
          decoding="async"
        />
      </figure>
    )
  }

  return (
    <figure className="portrait portrait--placeholder" aria-labelledby="portrait-placeholder-note">
      <span className="portrait-light" aria-hidden="true" />
      <span className="portrait-ground" aria-hidden="true" />
      <span className="portrait-type" aria-hidden="true">
        <span className="portrait-letter">A</span>
        <span className="portrait-letter portrait-letter--s">S</span>
      </span>
      <figcaption className="portrait-note" id="portrait-placeholder-note">
        <strong>Portrait placeholder</strong>
        <span>
          Replace with <code>{portrait.placeholderFile}</code>
        </span>
      </figcaption>
    </figure>
  )
}
