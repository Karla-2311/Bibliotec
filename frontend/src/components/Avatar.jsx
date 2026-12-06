export default function Avatar({ nombre, size = 36 }) {
  const iniciales = (nombre || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join('')

  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {iniciales || '?'}
    </span>
  )
}