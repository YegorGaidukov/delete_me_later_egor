import { useState, useEffect } from 'react'
import { toLocal } from '../utils/projection'
import { extractEdges } from '../utils/geometry'

export default function useOsmData() {
  const [buildings, setBuildings] = useState(null)
  const [streets, setStreets] = useState(null)
  const [edges, setEdges] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [buildingsRes, streetsRes] = await Promise.all([
          fetch(import.meta.env.BASE_URL + 'data/buildings.json'),
          fetch(import.meta.env.BASE_URL + 'data/streets.json'),
        ])

        const buildingsRaw = await buildingsRes.json()
        const streetsRaw = await streetsRes.json()

        // Project lat/lon to local meters and compute heights
        const projectedBuildings = buildingsRaw.map((b) => {
          const coords = b.coords.map(([lat, lon]) => toLocal(lat, lon))
          const height = b.height || (b.levels ? b.levels * 3.5 : 10)
          return { ...b, coords, height }
        })

        const projectedStreets = streetsRaw.map((s) => {
          const coords = s.coords.map(([lat, lon]) => toLocal(lat, lon))
          return { ...s, coords }
        })

        const allEdges = extractEdges(projectedBuildings)

        setBuildings(projectedBuildings)
        setStreets(projectedStreets)
        setEdges(allEdges)
      } catch (err) {
        console.error('Failed to load OSM data:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return { buildings, streets, edges, loading }
}
