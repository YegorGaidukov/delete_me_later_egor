import { useState } from 'react'
import './app.css'
import CityScene from './CityScene'
import InfoPanel from './InfoPanel'
import useOsmData from './hooks/useOsmData'
import { computeIsovist } from './utils/isovist'

function App() {
  const { buildings, streets, edges, loading } = useOsmData()
  const [isovistPolygon, setIsovistPolygon] = useState(null)
  const [clickPoint, setClickPoint] = useState(null)

  const handleGroundClick = (x, z) => {
    setClickPoint({ x, z })
    if (edges) {
      const polygon = computeIsovist(x, z, edges)
      setIsovistPolygon(polygon)
    }
  }

  return (
    <div className="w-screen h-screen relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <p className="text-lg">Loading city data...</p>
        </div>
      )}
      <CityScene
        buildings={buildings}
        streets={streets}
        edges={edges}
        isovistPolygon={isovistPolygon}
        onGroundClick={handleGroundClick}
      />
      <InfoPanel clickPoint={clickPoint} />
    </div>
  )
}

export default App
