import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance: Lenis | null = null

/** The active Lenis instance, or null when smooth scrolling is off (reduced motion, not mounted). */
export function getLenis() {
  return lenisInstance
}

/**
 * Enables Lenis smooth scrolling and routes in-page anchor clicks through it.
 * Router links (`#/...`) are left alone so they never reach this handler.
 * Falls back to native scrolling when the visitor prefers reduced motion.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    })
    lenisInstance = lenis

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return

      const targetElement = event.target as Element | null
      const anchor = targetElement?.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor || anchor.getAttribute('aria-disabled') === 'true') return

      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#' || hash.startsWith('#/')) return

      let target: HTMLElement | null = null
      try {
        target = document.querySelector<HTMLElement>(hash)
      } catch {
        target = null
      }
      if (!target) return

      event.preventDefault()
      lenis.scrollTo(target, {
        offset: target.id === 'home' ? 0 : -72,
        duration: 1.1,
      })
    }

    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      cancelAnimationFrame(frame)
      if (lenisInstance === lenis) lenisInstance = null
      lenis.destroy()
    }
  }, [])
}
