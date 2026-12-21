import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getLenis } from '../hooks/useSmoothScroll'

/**
 * Route-level scroll handling for the hash router:
 * - Route change without a hash: jump to the top.
 * - Route change with a hash (for example /#story): land on that section, below the sticky header.
 * - Hash change on the same page: scroll smoothly to the section.
 */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const previousPathRef = useRef<string | null>(null)

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  useEffect(() => {
    const previousPath = previousPathRef.current
    previousPathRef.current = pathname
    const changedPage = previousPath !== null && previousPath !== pathname

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = getLenis()

    const run = () => {
      const id = hash ? decodeURIComponent(hash.slice(1)) : ''
      const target = id ? document.getElementById(id) : null

      if (target) {
        const header = document.querySelector<HTMLElement>('.site-header')
        const offset = id === 'home' ? 0 : -((header?.offsetHeight ?? 72) + 16)
        const immediate = changedPage || reduceMotion

        if (lenis) {
          // The new page has a different height, so refresh Lenis's cached scroll limit
          // before asking it to jump. Without this, a short page clamps a long jump.
          lenis.resize()
          // Lenis also subtracts the target's scroll-margin-top, which sections already set
          // to the header height. Add it back so the header is never counted twice.
          const scrollMargin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
          lenis.scrollTo(target, {
            offset: offset + scrollMargin,
            immediate,
            force: true,
            duration: 1.05,
          })
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY + offset
          window.scrollTo(0, Math.max(0, top))
        }
        return
      }

      if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
    }

    // Wait for the new route's sections to mount before looking up a hash target.
    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(run)
    })

    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }
  }, [key, pathname, hash])

  return null
}
