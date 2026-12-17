import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Enables Lenis smooth scrolling and routes in-page anchor clicks through it.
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
      if (!hash || hash === '#') return

      const target = document.querySelector<HTMLElement>(hash)
      if (!target) return

      event.preventDefault()
      lenis.scrollTo(target, {
        offset: target.id === 'home' ? 0 : -72,
        duration: 1.1,
      })
      window.history.replaceState(null, '', hash)
    }

    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])
}
