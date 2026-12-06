import { Link } from 'react-router-dom'

export default function NoAutorizado() {
  return (
    <div className="container py-5 text-center">
      <h1 className="text-biblio">Acceso denegado</h1>
      <p>No tienes permiso para ver esta página.</p>
      <Link to="/" className="btn btn-biblio">Volver al inicio</Link>
    </div>
  )
}