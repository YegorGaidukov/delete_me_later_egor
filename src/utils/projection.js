// Center of Weimar
const CENTER_LAT = 50.9793
const CENTER_LON = 11.3298

// Meters per degree at this latitude
const M_PER_DEG_LAT = 111320
const M_PER_DEG_LON = Math.cos((CENTER_LAT * Math.PI) / 180) * 111320 // ~70,087

/**
 * Convert lat/lon to local meters (x, z) centered on Weimar.
 * x = east/west, z = north/south (negative z = north in Three.js)
 */
export function toLocal(lat, lon) {
  const x = (lon - CENTER_LON) * M_PER_DEG_LON
  const z = -(lat - CENTER_LAT) * M_PER_DEG_LAT
  return { x, z }
}
