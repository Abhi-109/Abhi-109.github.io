import { useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ExpertiseDoor } from '../../config'
import { Atmosphere, DustMotes, createConcreteTexture } from './DoorScene'
import { InteractiveDoor } from './InteractiveDoor'
import {
  FLOOR_Y,
  RIB_RADIUS,
  WALL_DEPTH,
  createFrameGeometry,
  createLeafGeometry,
  createRibSpecs,
  createWallGeometry,
} from './geometry'

interface DoorShowcaseSceneProps {
  door: ExpertiseDoor
  dark: boolean
  reduceMotion: boolean
  active: boolean
}

function CameraLook() {
  const lookAt = useMemo(() => new THREE.Vector3(0, -0.02, 0), [])

  useFrame(({ camera }) => {
    camera.lookAt(lookAt)
  })

  return null
}

function ShowcaseContent({
  door,
  dark,
  reduceMotion,
}: Omit<DoorShowcaseSceneProps, 'active'>) {
  const centers = useMemo(() => [0], [])
  const ribSpecs = useMemo(() => createRibSpecs(), [])
  const concrete = useMemo(() => createConcreteTexture(), [])

  const geometries = useMemo(
    () => ({
      wall: createWallGeometry(centers),
      frame: createFrameGeometry(),
      leaf: createLeafGeometry(),
      rib: new THREE.CylinderGeometry(RIB_RADIUS, RIB_RADIUS, 1, 10, 1, false),
    }),
    [centers],
  )

  useEffect(() => {
    return () => {
      geometries.wall.dispose()
      geometries.frame.dispose()
      geometries.leaf.dispose()
      geometries.rib.dispose()
      concrete?.dispose()
    }
  }, [concrete, geometries])

  return (
    <>
      <color attach="background" args={[dark ? '#090d0c' : '#101614']} />
      <Atmosphere dark={dark} reduceMotion={reduceMotion} />

      {/* The same concrete wall with one arch, so the open door stands in the room. */}
      <mesh geometry={geometries.wall} position={[0, 0, -WALL_DEPTH]} receiveShadow>
        <meshStandardMaterial
          map={concrete}
          bumpMap={concrete}
          bumpScale={0.035}
          color="#eef0ea"
          roughness={0.96}
          metalness={0}
        />
      </mesh>

      <mesh position={[0, FLOOR_Y, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial color="#1a221f" roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.055, 0.035]} receiveShadow>
        <boxGeometry args={[13.5, 0.11, 0.11]} />
        <meshStandardMaterial color="#28312d" roughness={0.7} metalness={0.08} />
      </mesh>

      {/* One door, held open: leaf swung back into the warm recess, floor glow on. */}
      <InteractiveDoor
        door={door}
        homeX={0}
        previewed={false}
        opening
        dimmed={false}
        dimAmount={1}
        dark={dark}
        reduceMotion={reduceMotion}
        frameGeometry={geometries.frame}
        leafGeometry={geometries.leaf}
        ribGeometry={geometries.rib}
        ribSpecs={ribSpecs}
      />

      <DustMotes dark={dark} reduceMotion={reduceMotion} />
      <CameraLook />
    </>
  )
}

/** Single open door for the top of a door page. Lazy-loaded; the CSS arch is the fallback. */
export default function DoorShowcaseScene({ active, ...props }: DoorShowcaseSceneProps) {
  return (
    <Canvas
      className="showcase-canvas"
      frameloop={active ? 'always' : 'never'}
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0.46, 5.9] }}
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
      <ShowcaseContent {...props} />
    </Canvas>
  )
}
