export default function Ground({ onGroundClick }) {
  const handleClick = (e) => {
    e.stopPropagation()
    const point = e.point
    if (onGroundClick) {
      onGroundClick(point.x, -point.z)
    }
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} onClick={handleClick}>
      <planeGeometry args={[2200, 2200]} />
      <meshStandardMaterial color="#f0ede8" />
    </mesh>
  )
}
