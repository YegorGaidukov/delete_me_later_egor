import { useMemo } from 'react'
import * as THREE from 'three'

export default function Isovist({ polygon }) {
  const geometry = useMemo(() => {
    if (!polygon || polygon.length < 3) return null

    const shape = new THREE.Shape()
    shape.moveTo(polygon[0].x, polygon[0].z)
    for (let i = 1; i < polygon.length; i++) {
      shape.lineTo(polygon[i].x, polygon[i].z)
    }
    shape.closePath()

    const geo = new THREE.ShapeGeometry(shape)
    // ShapeGeometry is in XY plane, rotate to lie flat on XZ
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [polygon])

  if (!geometry) return null

  return (
    <mesh geometry={geometry} position={[0, 0.1, 0]} raycast={() => null}>
      <meshBasicMaterial
        color="#2563eb"
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}
