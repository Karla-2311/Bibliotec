import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Recuperar from './pages/Recuperar'
import Restablecer from './pages/Restablecer'
import Home from './pages/Home'
import Libros from './pages/Libros'
import Prestamos from './pages/Prestamos'
import MisPrestamos from './pages/MisPrestamos'
import Usuarios from './pages/Usuarios'
import Perfil from './pages/Perfil'
import NoAutorizado from './pages/NoAutorizado'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/restablecer" element={<Restablecer />} />
      <Route path="/no-autorizado" element={<NoAutorizado />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/libros" element={<Libros />} />
          <Route path="/perfil" element={<Perfil />} />

          <Route element={<ProtectedRoute roles={['ADMIN', 'BIBLIOTECARIO']} />}>
            <Route path="/prestamos" element={<Prestamos />} />
          </Route>

          <Route element={<ProtectedRoute roles={['LECTOR']} />}>
            <Route path="/mis-prestamos" element={<MisPrestamos />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/usuarios" element={<Usuarios />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}