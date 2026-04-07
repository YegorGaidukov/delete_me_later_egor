import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Street half-widths in meters by highway type
const HALF_WIDTHS = {
  motorway: 8,
  trunk: 7,
  primary: 6,
  secondary: 4,
  tertiary: 3.5,
  residential: 3,
  unclassified: 3,
  service: 2,
  living_street: 2.5,
  pedestrian: 2,
  footway: 1,
  cycleway: 1,
  path: 0.75,
  track: 1.5,
}

function getHalfWidth(type) {
  return HALF_WIDTHS[type] || 2
}

export default function Streets({ data }) {
  const geometry = useMemo(() => {
    if (!data || data.length === 0) return null

    const geometries = []

    for (const street of data) {
      const coords = street.coords
      if (coords.length < 2) continue

      const hw = getHalfWidth(street.type)

      // Build a flat ribbon along the street segments
      for (let i = 0; i < coords.length - 1; i++) {
        const a = coords[i]
        const b = coords[i + 1]

        const dx = b.x - a.x
        const dz = b.z - a.z
        const len = Math.sqrt(dx * dx + dz * dz)
        if (len < 0.01) continue

        // Perpendicular direction
        const nx = -dz / len * hw
        const nz = dx / len * hw

        // Four corners of the strip
        const vertices = new Float32Array([
          a.x + nx, 0.05, a.z + nz,
          a.x - nx, 0.05, a.z - nz,
          b.x - nx, 0.05, b.z - nz,
          b.x + nx, 0.05, b.z + nz,
        ])

        const indices = [0, 1, 2, 0, 2, 3]

        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
        geo.setIndex(indices)
        geo.computeVertexNormals()
        geometries.push(geo)
      }
    }

    if (geometries.length === 0) return null

    const merged = mergeGeometries(geometries, false)
    for (const g of geometries) g.dispose()
    return merged
  }, [data])

  if (!geometry) return null

  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshStandardMaterial color="#e8e5e0" />
    </mesh>
  )
}
