import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
})

// Antes de cada petición: agrega el token JWT en el header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Si el token venció o es inválido, se cierra la sesión (menos en el propio login)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !esLogin) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

// Mensaje general para mostrar al usuario
export function mensajeDeError(error) {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
  }
  return error.response.data?.mensaje || 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}

// Errores por campo que manda el backend: { email: "...", password: "..." }
export function erroresDeCampos(error) {
  return error.response?.data?.errores || {}
}

export default api