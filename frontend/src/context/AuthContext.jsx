import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

function leerUsuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado)

  const guardarSesion = (data) => {
    localStorage.setItem('token', data.token)
    const datosUsuario = { nombre: data.nombre, email: data.email, rol: data.rol }
    localStorage.setItem('usuario', JSON.stringify(datosUsuario))
    setUsuario(datosUsuario)
    return datosUsuario
  }

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    return guardarSesion(data)
  }

  // El registro devuelve un token: el usuario entra directo
  const registro = async (datos) => {
    const { data } = await api.post('/auth/registro', datos)
    return guardarSesion(data)
  }

  const limpiarSesion = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  // Invalida el token en el servidor; si falla, igual se cierra la sesión local
  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // sin conexión o token ya inválido: no importa
    } finally {
      limpiarSesion()
    }
  }

  // Para refrescar datos del navbar (por ejemplo, tras editar el perfil)
  const actualizarUsuario = (cambios) => {
    const nuevo = { ...usuario, ...cambios }
    localStorage.setItem('usuario', JSON.stringify(nuevo))
    setUsuario(nuevo)
  }

  return (
    <AuthContext.Provider value={{ usuario, login, registro, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)