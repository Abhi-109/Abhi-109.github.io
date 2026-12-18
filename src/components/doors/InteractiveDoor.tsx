import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ExpertiseDoor } from '../../config'
import {
  AJAR_ANGLE,
  DOOR_BOTTOM_Y,
  DOOR_HEIGHT,
  DOOR_WIDTH,
  FLOOR_Y,
  HANDLE_X,
  HANDLE_Y,
  LEAF_BOTTOM_Y,
  LEAF_DEPTH,
  LEAF_WIDTH,
  LEAF_Z,
  OPEN_ANGLE,
  PLATE_Y,
  RECESS_BACK_Z,
  RECESS_CENTER_Z,
  RECESS_DEPTH,
  RECESS_FRONT_Z,
  RECESS_WIDTH,
} from './geometry'
import type { RibSpec } from './geometry'

interface InteractiveDoorProps {
  door: ExpertiseDoor
  homeX: number
  /** True when this door is the hovered, focused or pinned preview. */
  previewed: boolean
  /** True while this door is the one opening toward its page. */
  opening: boolean
  /** Another door is being previewed or opened, so this one dims a little. */
  dimmed: boolean
  /** Colour scale for dimmed doors: gentle during preview, deeper while a door opens. */
  dimAmount: number
  dark: boolean
  reduceMotion: boolean
  frameGeometry: THREE.BufferGeometry
  leafGeometry: THREE.BufferGeometry
  ribGeometry: THREE.BufferGeometry
  ribSpecs: readonly RibSpec[]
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

/** Soft warm pool used at the back of the recess and as light spilling under an ajar leaf. */
function makeWarmGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 192
  const context = canvas.getContext('2d')
  if (!context) return null

  const gradient = context.createRadialGradient(64, 120, 4, 64, 120, 78)
  gradient.addColorStop(0, 'rgba(255, 193, 122, 0.92)')
  gradient.addColorStop(0.38, 'rgba(212, 155, 97, 0.38)')
  gradient.addColorStop(1, 'rgba(212, 155, 97, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 192)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

const FLOOR_COLOR = new THREE.Color('#141b18')

function createMaterials(door: ExpertiseDoor) {
  const paintColor = new THREE.Color(door.color)
  const ribColor = new THREE.Color(door.color).offsetHSL(0, -0.015, 0.028)
  const frameColor = new THREE.Color('#28322e')
  const interiorColor = new THREE.Color('#7a5a41')
  const backColor = new THREE.Color('#8a6446')
  const brassColor = new THREE.Color('#c9a977')
  const plateColor = new THREE.Color('#b99762')

  const paint = new THREE.MeshStandardMaterial({
    color: paintColor.clone(),
    roughness: 0.56,
    metalness: 0.04,
    envMapIntensity: 0.55,
  })

  const rib = new THREE.MeshStandardMaterial({
    color: ribColor.clone(),
    roughness: 0.43,
    metalness: 0.06,
    envMapIntensity: 0.72,
  })

  const frame = new THREE.MeshStandardMaterial({
    color: frameColor.clone(),
    roughness: 0.6,
    metalness: 0.12,
    envMapIntensity: 0.38,
  })

  // The recess is a real BackSide box with warm, lightable walls: never a flat black plane.
  const interior = new THREE.MeshStandardMaterial({
    color: interiorColor.clone(),
    roughness: 0.86,
    metalness: 0,
    envMapIntensity: 0.25,
    side: THREE.BackSide,
  })

  const backPanel = new THREE.MeshStandardMaterial({
    color: backColor.clone(),
    emissive: new THREE.Color('#d68f4f'),
    emissiveIntensity: 0.32,
    roughness: 0.9,
    metalness: 0,
  })

  const brass = new THREE.MeshStandardMaterial({
    color: brassColor.clone(),
    roughness: 0.27,
    metalness: 0.92,
    envMapIntensity: 1.2,
  })

  const plate = new THREE.MeshStandardMaterial({
    color: plateColor.clone(),
    roughness: 0.36,
    metalness: 0.84,
    envMapIntensity: 1.05,
  })

  const label = new THREE.MeshBasicMaterial({
    map: makeLabelTexture(door.plate),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })

  const glow = new THREE.MeshBasicMaterial({
    map: makeWarmGlowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  })

  const spill = new THREE.MeshBasicMaterial({
    map: glow.map,
    transparent: true,
    depthWrite: false,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  })

  const floor = new THREE.MeshStandardMaterial({
    color: FLOOR_COLOR.clone(),
    roughness: 0.86,
    metalness: 0.04,
  })

  const base = {
    paint: paintColor,
    rib: ribColor,
    frame: frameColor,
    interior: interiorColor,
    backPanel: backColor,
    brass: brassColor,
    plate: plateColor,
    floor: FLOOR_COLOR,
  }

  const env = {
    paint: 0.55,
    rib: 0.72,
    frame: 0.38,
    brass: 1.2,
    plate: 1.05,
  }

  return { paint, rib, frame, interior, backPanel, brass, plate, label, glow, spill, floor, base, env }
}

type DoorMaterials = ReturnType<typeof createMaterials>

/**
 * One complete door group: recess box, frame, leaf, nameplate and handle all live here and
 * dim together. The leaf hinges on its left edge, sits inside the frame depth, and never
 * slides out of its arch or drops below the floor.
 */
export function InteractiveDoor({
  door,
  homeX,
  previewed,
  opening,
  dimmed,
  dimAmount,
  dark,
  reduceMotion,
  frameGeometry,
  leafGeometry,
  ribGeometry,
  ribSpecs,
}: InteractiveDoorProps) {
  const leafGroupRef = useRef<THREE.Group>(null)
  const handleRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  const materials = useMemo<DoorMaterials>(() => createMaterials(door), [door])
  const recessGeometry = useMemo(
    () => new THREE.BoxGeometry(RECESS_WIDTH, DOOR_HEIGHT + 0.02, RECESS_DEPTH),
    [],
  )

  const motionRef = useRef({ open: 0, dim: 1, light: 0.34, spill: 0, glow: 0.16, handle: 0, emissive: 0.32 })

  useEffect(() => {
    return () => {
      recessGeometry.dispose()
      for (const material of Object.values(materials)) {
        if (material instanceof THREE.Material) {
          material.map?.dispose()
          material.dispose()
        }
      }
    }
  }, [materials, recessGeometry])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 24)
    const motion = motionRef.current

    // Dim the whole group uniformly by scaling every material's base colour, never by hiding a part.
    const dimTarget = opening || previewed || !dimmed ? 1 : dimAmount
    const dimLambda = reduceMotion ? 50 : 7

    const openTarget = opening ? OPEN_ANGLE : previewed ? AJAR_ANGLE : 0
    const openLambda = reduceMotion ? 80 : opening ? 3.4 : previewed ? 9 : 7.5

    const lightTarget = opening ? 8 : previewed ? 3 : 0.34
    const spillTarget = opening ? 0.9 : previewed ? 0.55 : 0
    const glowTarget = opening ? 0.95 : previewed ? 0.62 : 0.16
    const emissiveTarget = opening ? 2.4 : previewed ? 1.3 : 0.32
    const handleTarget = opening ? 0.55 : previewed ? 0.13 : 0
    const softLambda = reduceMotion ? 50 : 6.5

    motion.open = THREE.MathUtils.damp(motion.open, openTarget, openLambda, dt)
    motion.dim = THREE.MathUtils.damp(motion.dim, dimTarget, dimLambda, dt)
    motion.light = THREE.MathUtils.damp(motion.light, lightTarget, softLambda, dt)
    motion.spill = THREE.MathUtils.damp(motion.spill, spillTarget, softLambda, dt)
    motion.glow = THREE.MathUtils.damp(motion.glow, glowTarget, softLambda, dt)
    motion.emissive = THREE.MathUtils.damp(motion.emissive, emissiveTarget, softLambda, dt)
    motion.handle = THREE.MathUtils.damp(motion.handle, handleTarget, reduceMotion ? 50 : 11, dt)

    if (leafGroupRef.current) leafGroupRef.current.rotation.y = motion.open
    if (handleRef.current) handleRef.current.rotation.z = motion.handle

    const dim = motion.dim
    materials.paint.color.copy(materials.base.paint).multiplyScalar(dim)
    materials.rib.color.copy(materials.base.rib).multiplyScalar(dim)
    materials.frame.color.copy(materials.base.frame).multiplyScalar(dim)
    materials.interior.color.copy(materials.base.interior).multiplyScalar(dim)
    materials.backPanel.color.copy(materials.base.backPanel).multiplyScalar(dim)
    materials.brass.color.copy(materials.base.brass).multiplyScalar(dim)
    materials.plate.color.copy(materials.base.plate).multiplyScalar(dim)
    materials.floor.color.copy(materials.base.floor).multiplyScalar(dim)

    materials.paint.envMapIntensity = materials.env.paint * dim
    materials.rib.envMapIntensity = materials.env.rib * dim
    materials.frame.envMapIntensity = materials.env.frame * dim
    materials.brass.envMapIntensity = materials.env.brass * dim
    materials.plate.envMapIntensity = materials.env.plate * dim

    materials.backPanel.emissiveIntensity = motion.emissive
    materials.label.opacity = 0.25 + 0.75 * dim
    materials.glow.opacity = motion.glow * dim
    materials.spill.opacity = motion.spill * dim

    if (lightRef.current) {
      lightRef.current.intensity = (dark ? motion.light * 1.15 : motion.light) * dim
    }
  })

  const doorCenterY = DOOR_BOTTOM_Y + DOOR_HEIGHT / 2

  return (
    <group position={[homeX, 0, 0]}>
      {/* Recess: a deep box with warm, lightable walls behind the opening. */}
      <mesh
        geometry={recessGeometry}
        material={materials.interior}
        position={[0, doorCenterY, RECESS_CENTER_Z]}
      />
      <mesh
        material={materials.backPanel}
        position={[0, DOOR_BOTTOM_Y + DOOR_HEIGHT * 0.52, RECESS_BACK_Z + 0.008]}
      >
        <planeGeometry args={[RECESS_WIDTH - 0.08, DOOR_HEIGHT - 0.1]} />
      </mesh>
      <mesh
        material={materials.glow}
        position={[0, DOOR_BOTTOM_Y + DOOR_HEIGHT * 0.56, RECESS_BACK_Z + 0.022]}
      >
        <planeGeometry args={[RECESS_WIDTH * 0.72, DOOR_HEIGHT * 0.64]} />
      </mesh>
      <pointLight
        ref={lightRef}
        color="#ffbf7d"
        intensity={0.34}
        distance={3.4}
        decay={2}
        position={[0, DOOR_BOTTOM_Y + 1.3, RECESS_FRONT_Z - 0.42]}
      />

      {/* Raised arch frame, fixed to the wall. */}
      <mesh
        geometry={frameGeometry}
        material={materials.frame}
        position={[0, DOOR_BOTTOM_Y, 0.012]}
        castShadow
        receiveShadow
      />

      {/* Hinged leaf. Pivot is the leaf's left edge; it stays inside the frame depth. */}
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

      {/* Warm light spilling out over the frame foot while the leaf is ajar or open. */}
      <mesh material={materials.spill} position={[0, DOOR_BOTTOM_Y + 0.52, 0.225]}>
        <planeGeometry args={[1.36, 1.15]} />
      </mesh>

      {/* Floor plate under the door, part of the same group so it dims with everything else. */}
      <mesh
        material={materials.floor}
        position={[0, FLOOR_Y + 0.006, 0.34]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[DOOR_WIDTH + 0.5, 0.72]} />
      </mesh>
    </group>
  )
}
