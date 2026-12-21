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

// The look target sits a little below the door centre so the floor in front of the
// doors (and its warm glow) stays in view.
const DESKTOP_CAMERA = { y: 0.36, z: 6.4, lookY: -0.06 }
const COMPACT_CAMERA = { y: 0.28, z: 5.75, lookY: -0.02 }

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
export function createConcreteTexture() {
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

    const openingMove = opening && openingX !== null && !reduceMotion

    if (openingMove && openingX !== null) {
      // Dolly in until the door fills the stage, keeping the handle in view.
      desiredPosition.set(openingX, 0.2, compact ? 2.7 : 2.3)
      desiredLook.set(openingX, -0.04, 0)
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

    // Reduced motion keeps the camera still for both preview and open; the route changes at once.
    const positionLambda = reduceMotion ? 60 : openingMove ? 5 : 3.6
    const lookLambda = reduceMotion ? 60 : openingMove ? 5.4 : 4.2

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

function makeDustTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) return null

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255, 236, 202, 1)')
  gradient.addColorStop(0.4, 'rgba(255, 224, 178, 0.55)')
  gradient.addColorStop(1, 'rgba(255, 214, 160, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/** Faint dust motes drifting through the room light. Static when reduced motion is on. */
export function DustMotes({ dark, reduceMotion }: { dark: boolean; reduceMotion: boolean }) {
  const count = 90

  const { base, phases, geometry } = useMemo(() => {
    const random = seededRandom(90417)
    const base = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    for (let index = 0; index < count; index += 1) {
      base[index * 3] = (random() * 2 - 1) * 4.6
      base[index * 3 + 1] = -1.15 + random() * 3.3
      base[index * 3 + 2] = 0.35 + random() * 3.3
      phases[index] = random() * Math.PI * 2
    }
    const positions = base.slice()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { base, phases, geometry }
  }, [])

  const texture = useMemo(() => makeDustTexture(), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      texture?.dispose()
    }
  }, [geometry, texture])

  useFrame((state) => {
    if (reduceMotion) return
    const t = state.clock.elapsedTime
    const attribute = geometry.attributes.position as THREE.BufferAttribute
    const positions = attribute.array as Float32Array
    for (let index = 0; index < count; index += 1) {
      const phase = phases[index] ?? 0
      const offset = index * 3
      positions[offset] = base[offset] + Math.sin(t * 0.11 + phase * 1.7) * 0.22
      positions[offset + 1] = base[offset + 1] + Math.sin(t * 0.16 + phase * 2.9) * 0.2
      positions[offset + 2] = base[offset + 2] + Math.cos(t * 0.09 + phase * 1.3) * 0.16
    }
    attribute.needsUpdate = true
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={texture ?? undefined}
        color="#ffe1b6"
        size={0.05}
        sizeAttenuation
        transparent
        opacity={dark ? 0.42 : 0.32}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

export function Atmosphere({ dark, reduceMotion }: { dark: boolean; reduceMotion: boolean }) {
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
          intensity={2.5}
          color="#fff3df"
          position={[0, 5, 3]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffd9ab"
          position={[-5, 1.5, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 6, 1]}
        />
        {/* A soft warm strip in front gives the brass plates and handles their glint. */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#fff0d8"
          position={[1.8, 2.4, 4.5]}
          scale={[1.8, 3.4, 1]}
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

      <DustMotes dark={dark} reduceMotion={Boolean(reduceMotion)} />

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
