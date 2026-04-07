import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Buildings from './Buildings'
import Streets from './Streets'
import Ground from './Ground'
import Isovist from './Isovist'

export default function CityScene({ buildings, streets, edges, isovistPolygon, onGroundClick }) {
  return (
    <Canvas
      camera={{ position: [0, 600, 600], fov: 50, near: 1, far: 5000 }}
      style={{ background: '#ffffff' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[400, 800, 200]} intensity={1.0} castShadow />
      <directionalLight position={[-300, 400, -200]} intensity={0.3} />
      <fog attach="fog" args={['#ffffff', 1200, 2800]} />
      <OrbitControls
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={30}
        maxDistance={2500}
        enableDamping
        dampingFactor={0.05}
      />
      <Buildings data={buildings} />
      <Streets data={streets} />
      <Ground onGroundClick={onGroundClick} />
      <Isovist polygon={isovistPolygon} />
    </Canvas>
  )
}
