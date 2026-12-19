/**
 * Full-screen warm veil used when a door opens into its page.
 * It lives directly on <body> so it survives the route change, then fades out over the new page.
 */

const VEIL_CLASS = 'page-veil'

let currentVeil: HTMLDivElement | null = null
let removeTimer = 0

/** Covers the screen with a warm veil over `fadeInMs`. */
export function showWarmVeil(fadeInMs: number): void {
  if (typeof document === 'undefined') return
  if (currentVeil) {
    currentVeil.remove()
    currentVeil = null
  }
  window.clearTimeout(removeTimer)

  const veil = document.createElement('div')
  veil.className = VEIL_CLASS
  veil.setAttribute('aria-hidden', 'true')
  document.body.appendChild(veil)
  currentVeil = veil

  // Commit the transparent state first so the fade starts from zero.
  void veil.offsetWidth
  window.requestAnimationFrame(() => {
    veil.style.transitionDuration = `${fadeInMs}ms`
    veil.style.opacity = '1'
  })
}

/** Fades the veil out over the new page and then removes it. */
export function hideWarmVeil(fadeOutMs: number): void {
  const veil = currentVeil
  if (!veil) return
  currentVeil = null

  veil.style.transitionDuration = `${fadeOutMs}ms`
  veil.style.opacity = '0'
  window.clearTimeout(removeTimer)
  removeTimer = window.setTimeout(() => veil.remove(), fadeOutMs + 80)
}
