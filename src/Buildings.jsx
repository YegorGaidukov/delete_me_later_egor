import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { buildingToShape } from './utils/geometry'

export default function Buildings({ data }) {
  const geometry = useMemo(() => {
    if (!data || data.length === 0) return null

    const geometries = []

    for (const building of data) {
      const shape = buildingToShape(building.coords)
      if (!shape) continue

      const extrudeSettings = {
        depth: building.height,
        bevelEnabled: false,
      }

      try {
        const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings)
        // ExtrudeGeometry extrudes along Z in local space.
        // We need to rotate so the extrusion goes along Y (up).
        geo.rotateX(-Math.PI / 2)
        geometries.push(geo)
      } catch {
        // Skip invalid buildings
      }
    }

    if (geometries.length === 0) return null

    const merged = mergeGeometries(geometries, false)
    // Dispose individual geometries after merging
    for (const g of geometries) g.dispose()

    merged.computeVertexNormals()
    return merged
  }, [data])

  if (!geometry) return null

  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshStandardMaterial color="#c8c2b8" />
    </mesh>
  )
}
