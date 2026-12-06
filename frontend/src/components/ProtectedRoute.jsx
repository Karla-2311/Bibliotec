import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// roles (opcional): lista de roles que pueden entrar, ej. ['ADMIN']
export default function ProtectedRoute({ roles }) {
  const { usuario } = useAuth()

  if (!usuario) return <Navigate to="/login" replace />
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/no-autorizado" replace />

  return <Outlet />
}