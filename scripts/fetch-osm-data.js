/**
 * One-time script to fetch building and street data from Overpass API.
 * Run with: node scripts/fetch-osm-data.js
 *
 * Downloads OSM data for a 2x2km area centered on Weimar and saves
 * compact JSON files to public/data/.
 */

// Try mirrors if main server is overloaded
const OVERPASS_URLS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
]
let OVERPASS_URL = OVERPASS_URLS[0]

// Bounding box: ~2x2km centered on Weimar (50.9793, 11.3298)
const BBOX = '50.970317,11.315532,50.988283,11.344068'

const BUILDINGS_QUERY = `[out:json][timeout:90];(way["building"](${BBOX}););out geom;`
const STREETS_QUERY = `[out:json][timeout:90];(way["highway"](${BBOX}););out geom;`

async function fetchOverpass(query, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`  Attempt ${attempt}/${retries}...`)
      const res = await fetch(OVERPASS_URL, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      if (!res.ok) throw new Error(`Overpass API error: ${res.status}`)
      return res.json()
    } catch (err) {
      if (attempt === retries) throw err
      console.log(`  Failed (${err.message}), retrying in 10s...`)
      await new Promise((r) => setTimeout(r, 10000))
    }
  }
}

function processBuildings(data) {
  return data.elements.map((el) => ({
    id: el.id,
    coords: el.geometry.map((g) => [g.lat, g.lon]),
    height: el.tags?.height ? parseFloat(el.tags.height) : null,
    levels: el.tags?.['building:levels'] ? parseInt(el.tags['building:levels']) : null,
  }))
}

function processStreets(data) {
  return data.elements.map((el) => ({
    id: el.id,
    coords: el.geometry.map((g) => [g.lat, g.lon]),
    type: el.tags?.highway || 'unknown',
  }))
}

import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'public', 'data')

async function main() {
  mkdirSync(outDir, { recursive: true })

  console.log('Fetching buildings from Overpass API...')
  const buildingsRaw = await fetchOverpass(BUILDINGS_QUERY)
  const buildings = processBuildings(buildingsRaw)
  const buildingsPath = join(outDir, 'buildings.json')
  writeFileSync(buildingsPath, JSON.stringify(buildings))
  console.log(`  ${buildings.length} buildings → ${buildingsPath}`)

  // Wait 5 seconds between requests to avoid rate limiting
  console.log('Waiting 5 seconds...')
  await new Promise((r) => setTimeout(r, 5000))

  console.log('Fetching streets from Overpass API...')
  const streetsRaw = await fetchOverpass(STREETS_QUERY)
  const streets = processStreets(streetsRaw)
  const streetsPath = join(outDir, 'streets.json')
  writeFileSync(streetsPath, JSON.stringify(streets))
  console.log(`  ${streets.length} streets → ${streetsPath}`)

  console.log('Done!')
}

main().catch((err) => {
  console.error('Error:', err)
  process.exit(1)
})
