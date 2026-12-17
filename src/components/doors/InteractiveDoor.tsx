import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { ExpertiseDoor } from '../../config'
import {
  DOOR_BOTTOM_Y,
  DOOR_HEIGHT,
  DOOR_WIDTH,
  FLOOR_Y,
  FRAME_WIDTH,
  HANDLE_X,
  HANDLE_Y,
  LEAF_BOTTOM_Y,
  LEAF_DEPTH,
  LEAF_WIDTH,
  LEAF_Z,
  PLATE_Y,
  WALL_DEPTH,
} from './geometry'
import type { RibSpec } from './geometry'

const OPEN_ANGLE = 1.42

interface InteractiveDoorProps {
  door: ExpertiseDoor
  index: number
  homeX: number
  targetX: number
  targetOpacity: number
  selected: boolean
  hovered: boolean
  compact: boolean
  dark: boolean
  reduceMotion: boolean
  frameGeometry: THREE.BufferGeometry
  leafGeometry: THREE.BufferGeometry
  ribGeometry: THREE.BufferGeometry
  ribSpecs: readonly RibSpec[]
  onHover: (index: number | null) => void
  onActivate: (index: number) => void
  suppressClickRef: { current: boolean }
}

function makeLabelTexture(text: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (!context) return null

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.textBaseline = 'middle'
  context.textAlign = 'left'

  const fontFamily = '"Manrope Variable", "Manrope", Arial, sans-serif'
  const characters = [...text]
  let fontSize = 66
  let spacing = 4

  const measure = (size: number, gap: number) => {
    context.font = `800 ${size}px ${fontFamily}`
    return (
      characters.reduce((total, character) => total + context.measureText(character).width, 0) +
      gap * (characters.length - 1)
    )
  }

  while (measure(fontSize, spacing) > 916 && fontSize > 30) {
    fontSize -= 2
    spacing = Math.max(2, spacing - 0.16)
  }

  const totalWidth = measure(fontSize, spacing)
  let cursorX = (canvas.width - totalWidth) / 2
  const centerY = canvas.height / 2 + 1

  context.font = `800 ${fontSize}px ${fontFamily}`

  // A light lower edge under the dark lettering reads as an engraved stroke.
  context.fillStyle = 'rgba(255, 236, 198, 0.42)'
  let shadowX = cursorX
  for (const character of characters) {
    context.fillText(character, shadowX, centerY + 1.8)
    shadowX += context.measureText(character).width + spacing
  }

  context.fillStyle = '#1c140c'
  for (const character of characters) {
    context.fillText(character, cursorX, centerY)
    cursorX += context.measureText(character).width + spacing
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function makeInteriorGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 192
  const context = canvas.getContext('2d')
  if (!context) return null

  const gradient = context.createRadialGradient(64, 120, 4, 64, 120, 78)
  gradient.addColorStop(0, 'rgba(255, 187, 112, 0.88)')
  gradient.addColorStop(0.38, 'rgba(212, 155, 97, 0.36)')
  gradient.addColorStop(1, 'rgba(212, 155, 97, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 192)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createMaterials(door: ExpertiseDoor) {
  const paint = new THREE.MeshStandardMaterial({
    color: door.color,
    roughness: 0.56,
    metalness: 0.04,
    envMapIntensity: 0.55,
    transparent: true,
  })

  const rib = new THREE.MeshStandardMaterial({
    color: new THREE.Color(door.color).offsetHSL(0, -0.015, 0.028),
    roughness: 0.43,
    metalness: 0.06,
    envMapIntensity: 0.72,
    transparent: true,
  })

  const frame = new THREE.MeshStandardMaterial({
    color: '#28322e',
    roughness: 0.6,
    metalness: 0.12,
    envMapIntensity: 0.38,
    transparent: true,
  })

  const interior = new THREE.MeshBasicMaterial({
    color: '#030505',
    side: THREE.BackSide,
    toneMapped: false,
    transparent: true,
  })

  const brass = new THREE.MeshStandardMaterial({
    color: '#c9a977',
    roughness: 0.27,
    metalness: 0.92,
    envMapIntensity: 1.2,
    transparent: true,
  })

  const plate = new THREE.MeshStandardMaterial({
    color: '#b99762',
    roughness: 0.36,
    metalness: 0.84,
    envMapIntensity: 1.05,
    transparent: true,
  })

  const label = new THREE.MeshBasicMaterial({
    map: makeLabelTexture(door.plate),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })

  const glow = new THREE.MeshBasicMaterial({
    map: makeInteriorGlowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  })

  return { paint, rib, frame, interior, brass, plate, label, glow }
}

type DoorMaterials = ReturnType<typeof createMaterials>

export function InteractiveDoor({
  door,
  index,
  homeX,
  targetX,
  targetOpacity,
  selected,
  hovered,
  compact,
  dark,
  reduceMotion,
  frameGeometry,
  leafGeometry,
  ribGeometry,
  ribSpecs,
  onHover,
  onActivate,
  suppressClickRef,
}: InteractiveDoorProps) {
  const groupRef = useRef<THREE.Group>(null)
  const leafGroupRef = useRef<THREE.Group>(null)
  const handleRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.SpotLight>(null)
  const lightTargetRef = useRef<THREE.Object3D>(null)
  const opacityRef = useRef(0)

  const materials = useMemo<DoorMaterials>(() => createMaterials(door), [door])

  useEffect(() => {
    return () => {
      for (const material of Object.values(materials)) {
        material.map?.dispose()
        material.dispose()
      }
    }
  }, [materials])

  useEffect(() => {
    if (lightRef.current && lightTargetRef.current) {
      lightRef.current.target = lightTargetRef.current
    }
  }, [])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    const dt = Math.min(delta, 1 / 24)

    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, reduceMotion ? 42 : 5.1, dt)
    group.position.z = THREE.MathUtils.damp(group.position.z, selected && !compact ? 0.08 : 0, 5.2, dt)

    const opacity = THREE.MathUtils.damp(
      opacityRef.current,
      targetOpacity,
      reduceMotion ? 42 : 6.4,
      dt,
    )
    if (Math.abs(opacity - opacityRef.current) > 0.0015) {
      opacityRef.current = opacity
      for (const material of Object.values(materials)) {
        const baseOpacity = material === materials.glow ? 0.68 : 1
        material.opacity = baseOpacity * opacity
      }
    }
    group.visible = opacityRef.current > 0.012 || targetOpacity > 0.5

    if (leafGroupRef.current) {
      leafGroupRef.current.rotation.y = THREE.MathUtils.damp(
        leafGroupRef.current.rotation.y,
        selected ? OPEN_ANGLE : 0,
        reduceMotion ? 34 : selected ? 3.6 : 5.4,
        dt,
      )
    }

    if (handleRef.current) {
      handleRef.current.rotation.z = THREE.MathUtils.damp(
        handleRef.current.rotation.z,
        selected ? 0.54 : hovered ? 0.085 : 0,
        reduceMotion ? 34 : 11,
        dt,
      )
    }

    if (lightRef.current) {
      const targetIntensity = dark
        ? selected
          ? 32
          : hovered
            ? 25
            : 7
        : selected
          ? 19
          : hovered
            ? 16
            : 0.4
      lightRef.current.intensity = THREE.MathUtils.damp(
        lightRef.current.intensity,
        targetIntensity,
        4.5,
        dt,
      )
    }
  })

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (!selected && !compact) onHover(index)
  }

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (!selected && !compact) onHover(null)
  }

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    if (suppressClickRef.current) return
    onActivate(index)
  }

  const targetY = DOOR_BOTTOM_Y + DOOR_HEIGHT * 0.52

  return (
    <group ref={groupRef} position={[homeX, 0, 0]}>
      {/* Raised arch frame */}
      <mesh
        geometry={frameGeometry}
        material={materials.frame}
        position={[0, DOOR_BOTTOM_Y, 0.012]}
        castShadow
        receiveShadow
      />

      {/* Dark room behind the opening */}
      <mesh
        material={materials.interior}
        position={[0, DOOR_BOTTOM_Y + DOOR_HEIGHT / 2, -WALL_DEPTH - 0.46]}
      >
        <boxGeometry args={[DOOR_WIDTH - 0.02, DOOR_HEIGHT - 0.02, 0.92]} />
      </mesh>
      <mesh
        material={materials.glow}
        position={[0, DOOR_BOTTOM_Y + DOOR_HEIGHT * 0.56, -WALL_DEPTH - 0.9]}
      >
        <planeGeometry args={[0.7, 1.5]} />
      </mesh>

      {/* Hinged leaf with painted vertical ribbing */}
      <group ref={leafGroupRef} position={[-LEAF_WIDTH / 2, LEAF_BOTTOM_Y, LEAF_Z]}>
        <mesh geometry={leafGeometry} material={materials.paint} castShadow receiveShadow />

        {ribSpecs.map((rib, ribIndex) => (
          <mesh
            key={ribIndex}
            geometry={ribGeometry}
            material={materials.rib}
            position={[rib.x, rib.y, LEAF_DEPTH + 0.008]}
            scale={[1, rib.height, 1]}
          />
        ))}

        {/* Small brass hinges on the hinge edge */}
        {[0.34, 1.28, 2.08].map((hingeY) => (
          <mesh
            key={hingeY}
            material={materials.plate}
            position={[0.002, hingeY, 0.052]}
            castShadow
          >
            <cylinderGeometry args={[0.011, 0.011, 0.1, 10]} />
          </mesh>
        ))}

        {/* Brass nameplate */}
        <group position={[LEAF_WIDTH / 2, PLATE_Y, 0]}>
          <mesh material={materials.plate} position={[0, 0, LEAF_DEPTH + 0.034]} castShadow>
            <boxGeometry args={[0.7, 0.132, 0.018]} />
          </mesh>
          <mesh material={materials.label} position={[0, 0, LEAF_DEPTH + 0.0445]}>
            <planeGeometry args={[0.655, 0.114]} />
          </mesh>
          {[-0.312, 0.312].map((rivetX) => (
            <mesh
              key={rivetX}
              material={materials.brass}
              position={[rivetX, 0, LEAF_DEPTH + 0.045]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.007, 0.007, 0.006, 10]} />
            </mesh>
          ))}
        </group>

        {/* Rosette stays fixed while the slim lever turns */}
        <mesh
          material={materials.brass}
          position={[HANDLE_X, HANDLE_Y, LEAF_DEPTH + 0.024]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.035, 0.038, 0.028, 20]} />
        </mesh>

        <group ref={handleRef} position={[HANDLE_X, HANDLE_Y, LEAF_DEPTH + 0.062]}>
          <mesh material={materials.brass} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.04, 12]} />
          </mesh>
          <mesh
            material={materials.brass}
            position={[-0.074, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <capsuleGeometry args={[0.0115, 0.145, 5, 12]} />
          </mesh>
        </group>
      </group>

      {/* Warm pool of light used for hover and the dark-room spotlight */}
      <spotLight
        ref={lightRef}
        position={[0, 3.12, 2.35]}
        color="#ffe4bd"
        intensity={0}
        angle={0.48}
        penumbra={0.8}
        distance={9}
        decay={1.9}
      />
      <object3D ref={lightTargetRef} position={[0, targetY, 0]} />

      {/* Invisible, generous hit target covering frame + leaf */}
      <mesh
        position={[0, DOOR_BOTTOM_Y + DOOR_HEIGHT / 2, 0.235]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[DOOR_WIDTH + FRAME_WIDTH * 1.5, DOOR_HEIGHT + 0.12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      <mesh position={[0, FLOOR_Y + 0.006, 0.34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[DOOR_WIDTH + 0.5, 0.72]} />
        <meshStandardMaterial color="#141b18" roughness={0.86} metalness={0.04} />
      </mesh>
    </group>
  )
}
