/**
 * Compute a 2D isovist (visibility polygon) from a point.
 * Casts rays in all directions, finds nearest building edge intersection.
 *
 * @param {number} cx - x coordinate of viewpoint
 * @param {number} cz - z coordinate of viewpoint
 * @param {Array} edges - array of {x1, z1, x2, z2} building edges
 * @param {number} maxRadius - maximum ray distance (default 200m)
 * @param {number} rayCount - number of rays to cast (default 360)
 * @returns {Array} polygon vertices as [{x, z}, ...]
 */
export function computeIsovist(cx, cz, edges, maxRadius = 200, rayCount = 360) {
  // Pre-filter: only edges within maxRadius bounding box
  const nearby = edges.filter((e) => {
    const minX = Math.min(e.x1, e.x2)
    const maxX = Math.max(e.x1, e.x2)
    const minZ = Math.min(e.z1, e.z2)
    const maxZ = Math.max(e.z1, e.z2)
    return (
      maxX >= cx - maxRadius &&
      minX <= cx + maxRadius &&
      maxZ >= cz - maxRadius &&
      minZ <= cz + maxRadius
    )
  })

  const points = []
  const angleStep = (Math.PI * 2) / rayCount

  for (let i = 0; i < rayCount; i++) {
    const angle = i * angleStep
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)

    let nearest = maxRadius

    for (const edge of nearby) {
      const t = raySegmentIntersection(cx, cz, dx, dz, edge.x1, edge.z1, edge.x2, edge.z2)
      if (t !== null && t < nearest) {
        nearest = t
      }
    }

    points.push({
      x: cx + dx * nearest,
      z: cz + dz * nearest,
    })
  }

  return points
}

/**
 * 2D ray-segment intersection.
 * Ray: origin (px, pz), direction (dx, dz)
 * Segment: (ax, az) to (bx, bz)
 * Returns distance t along ray, or null if no intersection.
 */
function raySegmentIntersection(px, pz, dx, dz, ax, az, bx, bz) {
  const ex = bx - ax
  const ez = bz - az

  const denom = dx * ez - dz * ex
  if (Math.abs(denom) < 1e-10) return null // parallel

  const t = ((ax - px) * ez - (az - pz) * ex) / denom
  const u = ((ax - px) * dz - (az - pz) * dx) / denom

  if (t > 0.001 && u >= 0 && u <= 1) {
    return t
  }
  return null
}
