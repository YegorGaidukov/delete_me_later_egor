import * as THREE from 'three'

/**
 * Check if polygon winding is clockwise using signed area.
 * Returns true if clockwise.
 */
function isClockwise(coords) {
  let sum = 0
  for (let i = 0; i < coords.length; i++) {
    const curr = coords[i]
    const next = coords[(i + 1) % coords.length]
    sum += (next.x - curr.x) * (next.z + curr.z)
  }
  return sum > 0
}

/**
 * Convert building footprint coordinates to a Three.js Shape.
 * Coordinates are in local meters {x, z}.
 * Shape is defined in XY plane (x→x, z→y) for ExtrudeGeometry.
 */
export function buildingToShape(coords) {
  if (coords.length < 3) return null

  // Ensure counterclockwise winding for Three.js Shape
  const ordered = isClockwise(coords) ? [...coords].reverse() : coords

  const shape = new THREE.Shape()
  shape.moveTo(ordered[0].x, ordered[0].z)
  for (let i = 1; i < ordered.length; i++) {
    shape.lineTo(ordered[i].x, ordered[i].z)
  }
  shape.closePath()
  return shape
}

/**
 * Extract all building footprint edges as line segments for isovist calculation.
 * Returns array of { x1, z1, x2, z2 }.
 */
export function extractEdges(buildings) {
  const edges = []
  for (const b of buildings) {
    const coords = b.coords
    for (let i = 0; i < coords.length - 1; i++) {
      edges.push({
        x1: coords[i].x,
        z1: coords[i].z,
        x2: coords[i + 1].x,
        z2: coords[i + 1].z,
      })
    }
    // Close the polygon
    if (coords.length > 2) {
      const last = coords[coords.length - 1]
      const first = coords[0]
      if (last.x !== first.x || last.z !== first.z) {
        edges.push({ x1: last.x, z1: last.z, x2: first.x, z2: first.z })
      }
    }
  }
  return edges
}
