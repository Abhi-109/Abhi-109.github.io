import * as THREE from 'three'

/* Shared architecture dimensions (world units). */
export const DOOR_WIDTH = 1.0
export const DOOR_HEIGHT = 2.65
export const DOOR_GAP = 0.26
export const DOOR_RADIUS = DOOR_WIDTH / 2
export const FRAME_WIDTH = 0.085
export const FRAME_DEPTH = 0.16
export const WALL_DEPTH = 0.28
export const WALL_LEFT = -5.6
export const WALL_RIGHT = 5.6
export const WALL_TOP = 2.95
export const FLOOR_Y = -1.36
export const DOOR_BOTTOM_Y = FLOOR_Y + 0.025

export const LEAF_WIDTH = 0.945
export const LEAF_HEIGHT = 2.585
export const LEAF_RADIUS = LEAF_WIDTH / 2
export const LEAF_SPRING = LEAF_HEIGHT - LEAF_RADIUS
export const LEAF_DEPTH = 0.072
export const LEAF_BOTTOM_Y = DOOR_BOTTOM_Y + 0.03
export const LEAF_Z = 0.052
export const RIB_RADIUS = 0.0125

export const HANDLE_X = 0.795
export const HANDLE_Y = 1.04
export const PLATE_Y = 2.19

/* Leaf motion: 15 degrees ajar on preview, hard stop at 95 degrees when opening. */
export const AJAR_ANGLE = (15 * Math.PI) / 180
export const OPEN_ANGLE = (95 * Math.PI) / 180

/* Recess: a deep, wider cavity behind the opening so the leaf swings clear of every wall. */
export const RECESS_WIDTH = 1.32
export const RECESS_DEPTH = 0.9
export const RECESS_FRONT_Z = -0.2
export const RECESS_CENTER_Z = RECESS_FRONT_Z - RECESS_DEPTH / 2
export const RECESS_BACK_Z = RECESS_FRONT_Z - RECESS_DEPTH

/* Screen-space hit target outline (projected corners) for the DOM door buttons. */
export const HIT_HALF_WIDTH = 0.6
export const HIT_Z = 0.2
export const HIT_TOP_Y = DOOR_BOTTOM_Y + DOOR_HEIGHT + FRAME_WIDTH + 0.035
export const HIT_BOTTOM_Y = DOOR_BOTTOM_Y - 0.03

export interface RibSpec {
  x: number
  y: number
  height: number
}

/** Adds a round-arched doorway outline (left jamb, semicircular head, right jamb). */
function traceArch(path: THREE.Path, left: number, bottom: number, width: number, height: number) {
  const radius = width / 2
  const springY = bottom + height - radius
  path.moveTo(left, bottom)
  path.lineTo(left, springY)
  path.absarc(left + radius, springY, radius, Math.PI, 0, true)
  path.lineTo(left + width, bottom)
  path.lineTo(left, bottom)
  path.closePath()
}

function createArchShape(left: number, bottom: number, width: number, height: number) {
  const shape = new THREE.Shape()
  traceArch(shape, left, bottom, width, height)
  return shape
}

/** Horizontal home position of each door in the closed row. */
export function doorHomeX(index: number, count: number) {
  return (index - (count - 1) / 2) * (DOOR_WIDTH + DOOR_GAP)
}

/** Concrete wall slab with four true arched cut-outs. */
export function createWallGeometry(centers: readonly number[]) {
  const wall = new THREE.Shape()
  wall.moveTo(WALL_LEFT, FLOOR_Y)
  wall.lineTo(WALL_RIGHT, FLOOR_Y)
  wall.lineTo(WALL_RIGHT, WALL_TOP)
  wall.lineTo(WALL_LEFT, WALL_TOP)
  wall.closePath()

  for (const centerX of centers) {
    const opening = new THREE.Path()
    traceArch(opening, centerX - DOOR_WIDTH / 2, DOOR_BOTTOM_Y, DOOR_WIDTH, DOOR_HEIGHT)
    wall.holes.push(opening)
  }

  const geometry = new THREE.ExtrudeGeometry(wall, {
    depth: WALL_DEPTH,
    bevelEnabled: false,
    curveSegments: 28,
    steps: 1,
  })
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Raised arched frame ring. The inner hole is the doorway, so the concrete wall
 * edge and frame overlap cleanly and give the opening a real reveal.
 */
export function createFrameGeometry() {
  const frame = new THREE.Shape()
  traceArch(
    frame,
    -(DOOR_WIDTH / 2 + FRAME_WIDTH),
    -0.027,
    DOOR_WIDTH + FRAME_WIDTH * 2,
    DOOR_HEIGHT + FRAME_WIDTH + 0.027,
  )

  const opening = new THREE.Path()
  traceArch(opening, -DOOR_WIDTH / 2, 0, DOOR_WIDTH, DOOR_HEIGHT)
  frame.holes.push(opening)

  const geometry = new THREE.ExtrudeGeometry(frame, {
    depth: FRAME_DEPTH,
    bevelEnabled: true,
    bevelSize: 0.007,
    bevelThickness: 0.007,
    bevelSegments: 2,
    curveSegments: 28,
    steps: 1,
  })
  geometry.computeVertexNormals()
  return geometry
}

/** Solid arched door leaf. Its origin sits at the hinge line (bottom-left). */
export function createLeafGeometry() {
  const shape = createArchShape(0, 0, LEAF_WIDTH, LEAF_HEIGHT)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: LEAF_DEPTH,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 28,
    steps: 1,
  })
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Fine vertical reeded ribs across the door face. Each rib is shortened near the
 * arch shoulders so the row follows the semicircular head.
 */
export function createRibSpecs(): RibSpec[] {
  const specs: RibSpec[] = []
  const margin = 0.048
  const targetSpacing = 0.044
  const usable = LEAF_WIDTH - margin * 2
  const count = Math.max(2, Math.round(usable / targetSpacing))
  const spacing = usable / (count - 1)

  for (let index = 0; index < count; index += 1) {
    const x = margin + index * spacing
    const dx = x - LEAF_WIDTH / 2
    const archTop =
      LEAF_SPRING + Math.sqrt(Math.max(0, LEAF_RADIUS * LEAF_RADIUS - dx * dx)) - 0.026
    const bottom = 0.036
    const top = Math.max(bottom + 0.2, archTop)
    specs.push({ x, y: (bottom + top) / 2, height: top - bottom })
  }

  return specs
}
