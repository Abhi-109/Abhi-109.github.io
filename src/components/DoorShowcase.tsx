import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import type { ExpertiseDoor } from '../config'
import { pad2 } from '../lib/content'
import { supportsWebGL } from '../lib/webgl'

const DoorShowcaseScene = lazy(() => import('./doors/DoorShowcaseScene'))

interface BoundaryProps {
  children: ReactNode
  onError: () => void
}

class ShowcaseErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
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

/** Follows the room theme (pull cord or hero pill) through the root data-theme attribute. */
function useDocumentDark() {
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  )

  useEffect(() => {
    const root = document.documentElement
    const read = () => setDark(root.dataset.theme === 'dark')
    read()
    const observer = new MutationObserver(read)
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  return dark
}

interface DoorShowcaseProps {
  door: ExpertiseDoor
  index: number
  total: number
}

/**
 * The door page's top scene: the same door, held open in the room. The 3D scene is
 * lazy-loaded and paused offscreen; a CSS arch shows while it loads or when WebGL is off.
 */
export function DoorShowcase({ door, index, total }: DoorShowcaseProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const dark = useDocumentDark()
  const near = useInView(ref, { margin: '320px 0px 320px 0px', once: true })
  const active = useInView(ref, { margin: '80px 0px 80px 0px' })

  const [webgl, setWebgl] = useState<boolean | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // Let the lightweight arch open and the heading paint before creating a GPU context.
    const timer = window.setTimeout(() => setWebgl(supportsWebGL()), 450)
    return () => window.clearTimeout(timer)
  }, [])

  const showScene = webgl === true && !failed && near

  return (
    <div ref={ref} className="door-showcase" aria-hidden="true">
      <div className="door-showcase__arch">
        <div className="door-arch__frame">
          <div className="door-arch__leaf">
            <span className="door-arch__plate">{door.plate}</span>
            <span className="door-arch__handle" />
          </div>
        </div>
      </div>

      {showScene ? (
        <div className="door-showcase__canvas">
          <ShowcaseErrorBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <DoorShowcaseScene
                door={door}
                dark={dark}
                reduceMotion={Boolean(reduceMotion)}
                active={active}
              />
            </Suspense>
          </ShowcaseErrorBoundary>
        </div>
      ) : null}

      <p className="door-showcase__caption">
        <span className="door-showcase__caption-dot" />
        Door {pad2(index + 1)} / {pad2(total)} · open
      </p>
    </div>
  )
}
