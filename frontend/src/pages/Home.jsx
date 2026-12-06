import { Button } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { usuario, logout } = useAuth()

  return (
    <div className="container py-5">
      <h1 className="text-biblio">Hola, {usuario.nombre}</h1>
      <p className="mb-1"><strong>Correo:</strong> {usuario.email}</p>
      <p><strong>Rol:</strong> {usuario.rol}</p>
      <Button variant="outline-secondary" onClick={logout}>Cerrar sesión</Button>
    </div>
  )
}