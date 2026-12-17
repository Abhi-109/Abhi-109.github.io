import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { ExpertiseDoor } from '../../config'
import { InteractiveDoor } from './InteractiveDoor'
import {
  FLOOR_Y,
  RIB_RADIUS,
  WALL_DEPTH,
  createFrameGeometry,
  createLeafGeometry,
  createRibSpecs,
  createWallGeometry,
  doorHomeX,
} from './geometry'

const COMPACT_SPACING = 1.22
const SELECTED_FRAMING_OFFSET = 1.0

export interface DoorSceneProps {
  doors: readonly ExpertiseDoor[]
  selectedIndex: number | null
  hoveredIndex: number | null
  mobileIndex: number
  compact: boolean
  dark: boolean
  reduceMotion: boolean
  active: boolean
  onHover: (index: number | null) => void
  onActivate: (index: number) => void
  suppressClickRef: { current: boolean }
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
  selectedDoor,
  selectedHomeX,
  hoveredIndex,
  compact,
  reduceMotion,
  centers,
}: {
  selectedDoor: ExpertiseDoor | null
  selectedHomeX: number | null
  hoveredIndex: number | null
  compact: boolean
  reduceMotion: boolean
  centers: readonly number[]
}) {
  const { camera } = useThree()
  const lookRef = useRef(new THREE.Vector3(0, 0.13, 0))
  const desiredPosition = useMemo(() => new THREE.Vector3(0, 0.34, 6.9), [])
  const desiredLook = useMemo(() => new THREE.Vector3(0, 0.13, 0), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 24)

    if (selectedDoor && selectedHomeX !== null) {
      if (compact) {
        desiredPosition.set(0, 0.28, 5.78)
        desiredLook.set(0, 0.08, 0)
      } else {
        const side = selectedDoor.side === 'left' ? -1 : 1
        const anchorX = selectedHomeX - side * SELECTED_FRAMING_OFFSET
        desiredPosition.set(anchorX - side * 0.06, 0.34, 5.72)
        desiredLook.set(anchorX, 0.13, 0)
      }
    } else if (compact) {
      desiredPosition.set(0, 0.26, 6.25)
      desiredLook.set(0, 0.08, 0)
    } else {
      const hoverX = hoveredIndex !== null ? (centers[hoveredIndex] ?? 0) : 0
      const pointerX = reduceMotion ? 0 : state.pointer.x
      const pointerY = reduceMotion ? 0 : state.pointer.y
      desiredPosition.set(
        hoverX * 0.075 + pointerX * 0.035,
        0.34 - pointerY * 0.02,
        hoveredIndex !== null ? 6.78 : 6.9,
      )
      desiredLook.set(hoverX * 0.07 + pointerX * 0.025, 0.14, 0)
    }

    const positionLambda = reduceMotion ? 55 : selectedDoor ? 3.1 : 3.8
    const lookLambda = reduceMotion ? 55 : 4.2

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
  selectedIndex,
  hoveredIndex,
  mobileIndex,
  compact,
  dark,
  reduceMotion,
  onHover,
  onActivate,
  suppressClickRef,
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

  const selectedDoor = selectedIndex !== null ? (doors[selectedIndex] ?? null) : null
  const selectedHomeX = selectedIndex !== null ? (centers[selectedIndex] ?? null) : null
  const baseZ = -WALL_DEPTH

  return (
    <>
      <color attach="background" args={[dark ? '#090d0c' : '#101614']} />
      <Atmosphere dark={dark} reduceMotion={Boolean(reduceMotion)} />

      {/* Concrete wall with real arched openings */}
      <mesh
        geometry={geometries.wall}
        position={[0, 0, baseZ]}
        receiveShadow
      >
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
        const selected = selectedIndex === index
        const hovered = hoveredIndex === index && selectedIndex === null && !compact

        let targetX = centers[index]
        let targetOpacity = 1

        if (compact) {
          if (selectedIndex !== null) {
            if (selected) {
              targetX = 0
              targetOpacity = 1
            } else {
              targetX = centers[index] + (index < selectedIndex ? -2.5 : 2.5)
              targetOpacity = 0
            }
          } else {
            targetX = (index - mobileIndex) * COMPACT_SPACING
            targetOpacity = Math.abs(index - mobileIndex) <= 1 ? 1 : 0
          }
        } else if (selectedIndex !== null) {
          if (selected) {
            // The chosen door stays aligned with its arch; the camera pans to frame it.
            targetX = centers[index]
            targetOpacity = 1
          } else {
            targetX = centers[index] + (centers[index] < 0 ? -1.7 : 1.7)
            targetOpacity = 0
          }
        }

        return (
          <InteractiveDoor
            key={door.id}
            door={door}
            index={index}
            homeX={centers[index]}
            targetX={targetX}
            targetOpacity={targetOpacity}
            selected={selected}
            hovered={hovered}
            compact={compact}
            dark={dark}
            reduceMotion={Boolean(reduceMotion)}
            frameGeometry={geometries.frame}
            leafGeometry={geometries.leaf}
            ribGeometry={geometries.rib}
            ribSpecs={ribSpecs}
            onHover={onHover}
            onActivate={onActivate}
            suppressClickRef={suppressClickRef}
          />
        )
      })}

      <CameraRig
        selectedDoor={selectedDoor}
        selectedHomeX={selectedHomeX}
        hoveredIndex={compact ? null : hoveredIndex}
        compact={compact}
        reduceMotion={Boolean(reduceMotion)}
        centers={centers}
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
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0.34, 6.9] }}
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
