import { useEffect } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { portfolio } from '../config'

/**
 * Shows the real cutout portrait when `portfolio.portrait.src` is set.
 * Until then it renders a clearly labelled monogram placeholder — never a generated face.
 */
export function Portrait() {
  const { portrait } = portfolio
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 62, damping: 18, mass: 0.7 })
  const springY = useSpring(y, { stiffness: 62, damping: 18, mass: 0.7 })

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return

    const onPointerMove = (event: PointerEvent) => {
      x.set((event.clientX / window.innerWidth - 0.5) * 22)
      y.set((event.clientY / window.innerHeight - 0.5) * 14)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [reduceMotion, x, y])

  const motionStyle = {
    x: reduceMotion ? 0 : springX,
    y: reduceMotion ? 0 : springY,
  }

  if (portrait.src) {
    return (
      <motion.figure className="portrait portrait--image" style={motionStyle}>
        <img src={portrait.src} alt={portrait.alt} draggable={false} decoding="async" />
      </motion.figure>
    )
  }

  return (
    <motion.figure
      className="portrait portrait--placeholder"
      style={motionStyle}
      aria-labelledby="portrait-placeholder-note"
    >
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
    </motion.figure>
  )
}
