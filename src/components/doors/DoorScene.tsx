import { useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { ExpertiseDoor } from '../../config'
import { InteractiveDoor } from './InteractiveDoor'
import {
  FLOOR_Y,
  HIT_BOTTOM_Y,
  HIT_HALF_WIDTH,
  HIT_TOP_Y,
  HIT_Z,
  RIB_RADIUS,
  WALL_DEPTH,
  createFrameGeometry,
  createLeafGeometry,
  createRibSpecs,
  createWallGeometry,
  doorHomeX,
} from './geometry'

const DESKTOP_CAMERA = { y: 0.34, z: 6.4, lookY: 0.13 }
const COMPACT_CAMERA = { y: 0.26, z: 5.75, lookY: 0.1 }

export interface DoorSceneProps {
  doors: readonly ExpertiseDoor[]
  compact: boolean
  compactIndex: number
  previewIndex: number | null
  openingIndex: number | null
  dark: boolean
  reduceMotion: boolean
  active: boolean
  hitRefs: MutableRefObject<Array<HTMLButtonElement | null>>
}

function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** Procedural mottled grey-green concrete — no external image assets required. */
function createConcreteTexture() {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) return null

  const random = seededRandom(20261217)
  context.fillStyle = '#8f9b92'
  context.fillRect(0, 0, size, size)

  const palette = ['64, 76, 69', '96, 109, 100', '130, 142, 132', '176, 182, 170', '49, 60, 54', '142, 153, 139']

  for (let index = 0; index < 170; index += 1) {
    const x = random() * size
    const y = random() * size
    const radius = 36 + random() * 240
    const color = palette[Math.floor(random() * palette.length)]
    const alpha = 0.065 + random() * 0.11
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, `rgba(${color}, ${alpha})`)
    gradient.addColorStop(0.55, `rgba(${color}, ${alpha * 0.55})`)
    gradient.addColorStop(1, `rgba(${color}, 0)`)
    context.fillStyle = gradient
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  // Broad trowel sweeps.
  context.lineCap = 'round'
  for (let index = 0; index < 80; index += 1) {
    const x = random() * size
    const y = random() * size
    const length = 60 + random() * 230
    const bend = (random() - 0.5) * 90
    context.beginPath()
    context.moveTo(x, y)
    context.quadraticCurveTo(x + length * 0.5, y + bend, x + length, y + (random() - 0.5) * 50)
    context.lineWidth = 1 + random() * 5
    context.strokeStyle = `rgba(${random() > 0.5 ? '45, 57, 51' : '214, 217, 204'}, ${0.035 + random() * 0.055})`
    context.stroke()
  }

  // Fine pores, flecks and pitting.
  for (let index = 0; index < 3200; index += 1) {
    const x = random() * size
    const y = random() * size
    const radius = 0.5 + random() * 2.4
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fillStyle =
      random() > 0.46
        ? `rgba(32, 42, 37, ${0.035 + random() * 0.075})`
        : `rgba(218, 218, 204, ${0.025 + random() * 0.055})`
    context.fill()
  }

  // A few faint water/stain streaks from above.
  for (let index = 0; index < 16; index += 1) {
    const x = random() * size
    const length = 120 + random() * 360
    const gradient = context.createLinearGradient(x, 0, x, length)
    gradient.addColorStop(0, 'rgba(55, 66, 59, 0.08)')
    gradient.addColorStop(1, 'rgba(55, 66, 59, 0)')
    context.fillStyle = gradient
    context.fillRect(x, random() * 120, 4 + random() * 16, length)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(0.235, 0.235)
  texture.offset.set(0.19, 0.27)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function CameraRig({
  openingX,
  previewX,
  compact,
  compactX,
  hasPreview,
  reduceMotion,
}: {
  openingX: number | null
  previewX: number | null
  compact: boolean
  compactX: number
  hasPreview: boolean
  reduceMotion: boolean
}) {
  const { camera } = useThree()
  const lookRef = useRef(new THREE.Vector3(0, DESKTOP_CAMERA.lookY, 0))
  const desiredPosition = useMemo(() => new THREE.Vector3(0, DESKTOP_CAMERA.y, DESKTOP_CAMERA.z), [])
  const desiredLook = useMemo(() => new THREE.Vector3(0, DESKTOP_CAMERA.lookY, 0), [])
  const opening = openingX !== null

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 24)

    if (opening && openingX !== null) {
      // Move toward the chosen door before the page changes.
      desiredPosition.set(openingX, 0.3, compact ? 3.9 : 3.5)
      desiredLook.set(openingX, 0.1, 0)
    } else if (compact) {
      desiredPosition.set(compactX, COMPACT_CAMERA.y, hasPreview && !reduceMotion ? 5.5 : COMPACT_CAMERA.z)
      desiredLook.set(compactX, COMPACT_CAMERA.lookY, 0)
    } else if (previewX !== null && !reduceMotion) {
      // A gentle push in toward the previewed door; the whole row stays in view.
      // With reduced motion the camera stays still and only the card and leaf respond.
      desiredPosition.set(previewX * 0.05, DESKTOP_CAMERA.y, 6.24)
      desiredLook.set(previewX * 0.04, DESKTOP_CAMERA.lookY, 0)
    } else {
      desiredPosition.set(0, DESKTOP_CAMERA.y, DESKTOP_CAMERA.z)
      desiredLook.set(0, DESKTOP_CAMERA.lookY, 0)
    }

    const positionLambda = reduceMotion ? 60 : opening ? 2.6 : 3.6
    const lookLambda = reduceMotion ? 60 : opening ? 3.2 : 4.2

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosition.x, positionLambda, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosition.y, positionLambda, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosition.z, positionLambda, dt)

    lookRef.current.x = THREE.MathUtils.damp(lookRef.current.x, desiredLook.x, lookLambda, dt)
    lookRef.current.y = THREE.MathUtils.damp(lookRef.current.y, desiredLook.y, lookLambda, dt)
    lookRef.current.z = THREE.MathUtils.damp(lookRef.current.z, desiredLook.z, lookLambda, dt)

    camera.lookAt(lookRef.current)
  })

  return null
}

const projectVector = new THREE.Vector3()

/**
 * Projects each door's arch outline to stage pixels every frame and places the DOM buttons
 * over the right arch. The buttons stay in sync through camera moves, resize and theme changes.
 */
function HitProjector({
  centers,
  hitRefs,
}: {
  centers: readonly number[]
  hitRefs: MutableRefObject<Array<HTMLButtonElement | null>>
}) {
  const { camera, size } = useThree()
  const lastRects = useRef<Array<{ left: number; top: number; width: number; height: number }>>([])

  useFrame(() => {
    camera.updateMatrixWorld()
    for (let index = 0; index < centers.length; index += 1) {
      const element = hitRefs.current?.[index]
      if (!element) continue

      const cx = centers[index] ?? 0
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity

      for (const corner of [
        [cx - HIT_HALF_WIDTH, HIT_BOTTOM_Y, HIT_Z],
        [cx + HIT_HALF_WIDTH, HIT_BOTTOM_Y, HIT_Z],
        [cx - HIT_HALF_WIDTH, HIT_TOP_Y, HIT_Z],
        [cx + HIT_HALF_WIDTH, HIT_TOP_Y, HIT_Z],
      ] as const) {
        projectVector.set(corner[0], corner[1], corner[2]).project(camera)
        const px = (projectVector.x * 0.5 + 0.5) * size.width
        const py = (-projectVector.y * 0.5 + 0.5) * size.height
        if (px < minX) minX = px
        if (px > maxX) maxX = px
        if (py < minY) minY = py
        if (py > maxY) maxY = py
      }

      const next = { left: minX, top: minY, width: maxX - minX, height: maxY - minY }
      const prev = lastRects.current[index]
      if (
        prev &&
        Math.abs(prev.left - next.left) < 0.35 &&
        Math.abs(prev.top - next.top) < 0.35 &&
        Math.abs(prev.width - next.width) < 0.35 &&
        Math.abs(prev.height - next.height) < 0.35
      ) {
        continue
      }
      lastRects.current[index] = next
      element.style.width = `${next.width.toFixed(1)}px`
      element.style.height = `${next.height.toFixed(1)}px`
      element.style.transform = `translate3d(${next.left.toFixed(1)}px, ${next.top.toFixed(1)}px, 0)`
    }
  })

  return null
}

function Atmosphere({ dark, reduceMotion }: { dark: boolean; reduceMotion: boolean }) {
  const { scene, gl } = useThree()
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const hemisphereRef = useRef<THREE.HemisphereLight>(null)
  const keyRef = useRef<THREE.DirectionalLight>(null)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 24)
    const lambda = reduceMotion ? 50 : 3.4

    scene.environmentIntensity = THREE.MathUtils.damp(
      scene.environmentIntensity,
      dark ? 0.3 : 0.58,
      lambda,
      dt,
    )
    gl.toneMappingExposure = THREE.MathUtils.damp(
      gl.toneMappingExposure,
      dark ? 0.9 : 0.99,
      lambda,
      dt,
    )

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        dark ? 0.07 : 0.24,
        lambda,
        dt,
      )
    }
    if (hemisphereRef.current) {
      hemisphereRef.current.intensity = THREE.MathUtils.damp(
        hemisphereRef.current.intensity,
        dark ? 0.1 : 0.36,
        lambda,
        dt,
      )
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.damp(
        keyRef.current.intensity,
        dark ? 0.22 : 1.55,
        lambda,
        dt,
      )
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} color="#c8d2c8" intensity={0.24} />
      <hemisphereLight ref={hemisphereRef} args={['#f5efe4', '#1b211e', 0.36]} />
      <directionalLight
        ref={keyRef}
        position={[-3.4, 6.2, 8.5]}
        intensity={1.55}
        color="#fff1dd"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={4}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-bias={-0.0004}
        shadow-normalBias={0.028}
      />
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#fff3df"
          position={[0, 5, 3]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#ffd9ab"
          position={[-5, 1.5, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.65}
          color="#b7d3c6"
          position={[5, 1, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.38}
          color="#cbb38e"
          position={[0, -2, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
      </Environment>
    </>
  )
}

function SceneContent({
  doors,
  compact,
  compactIndex,
  previewIndex,
  openingIndex,
  dark,
  reduceMotion,
  hitRefs,
}: Omit<DoorSceneProps, 'active'>) {
  const centers = useMemo(
    () => doors.map((_, index) => doorHomeX(index, doors.length)),
    [doors],
  )
  const ribSpecs = useMemo(() => createRibSpecs(), [])

  const geometries = useMemo(
    () => ({
      wall: createWallGeometry(centers),
      frame: createFrameGeometry(),
      leaf: createLeafGeometry(),
      rib: new THREE.CylinderGeometry(RIB_RADIUS, RIB_RADIUS, 1, 10, 1, false),
    }),
    [centers],
  )

  const concrete = useMemo(() => createConcreteTexture(), [])

  useEffect(() => {
    return () => {
      geometries.wall.dispose()
      geometries.frame.dispose()
      geometries.leaf.dispose()
      geometries.rib.dispose()
      concrete?.dispose()
    }
  }, [concrete, geometries])

  const baseZ = -WALL_DEPTH
  const openingX = openingIndex !== null ? (centers[openingIndex] ?? null) : null
  const previewX = previewIndex !== null ? (centers[previewIndex] ?? null) : null
  const compactX = centers[compactIndex] ?? 0

  return (
    <>
      <color attach="background" args={[dark ? '#090d0c' : '#101614']} />
      <Atmosphere dark={dark} reduceMotion={Boolean(reduceMotion)} />

      {/* Concrete wall with four true arched openings. Every opening always holds its door group. */}
      <mesh geometry={geometries.wall} position={[0, 0, baseZ]} receiveShadow>
        <meshStandardMaterial
          map={concrete}
          bumpMap={concrete}
          bumpScale={0.035}
          color="#eef0ea"
          roughness={0.96}
          metalness={0}
        />
      </mesh>

      {/* Floor and a low skirting plinth */}
      <mesh position={[0, FLOOR_Y, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial color="#1a221f" roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.055, 0.035]} receiveShadow>
        <boxGeometry args={[13.5, 0.11, 0.11]} />
        <meshStandardMaterial color="#28312d" roughness={0.7} metalness={0.08} />
      </mesh>

      {doors.map((door, index) => {
        const opening = openingIndex === index
        const previewed = !opening && previewIndex === index
        const dimmed = openingIndex !== null ? !opening : previewIndex !== null && previewIndex !== index

        return (
          <InteractiveDoor
            key={door.id}
            door={door}
            homeX={centers[index] ?? 0}
            previewed={previewed}
            opening={opening}
            dimmed={dimmed}
            dimAmount={openingIndex !== null ? 0.4 : 0.62}
            dark={dark}
            reduceMotion={Boolean(reduceMotion)}
            frameGeometry={geometries.frame}
            leafGeometry={geometries.leaf}
            ribGeometry={geometries.rib}
            ribSpecs={ribSpecs}
          />
        )
      })}

      <HitProjector centers={centers} hitRefs={hitRefs} />

      <CameraRig
        openingX={openingX}
        previewX={previewX}
        compact={compact}
        compactX={compactX}
        hasPreview={previewIndex !== null}
        reduceMotion={Boolean(reduceMotion)}
      />
    </>
  )
}

export default function DoorScene({ active, ...props }: DoorSceneProps) {
  return (
    <Canvas
      className="door-canvas"
      frameloop={active ? 'always' : 'never'}
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, DESKTOP_CAMERA.y, DESKTOP_CAMERA.z] }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.99
        gl.shadowMap.type = THREE.PCFShadowMap
      }}
    >
      <SceneContent {...props} />
    </Canvas>
  )
}
