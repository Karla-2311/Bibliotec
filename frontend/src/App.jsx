import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Home from './pages/Home'
import NoAutorizado from './pages/NoAutorizado'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/no-autorizado" element={<NoAutorizado />} />

      {/* Cualquier usuario con sesión */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Home />} />
      </Route>

      {/* Ejemplo para más adelante: solo ADMIN
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/usuarios" element={<Usuarios />} />
      </Route>
      */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}