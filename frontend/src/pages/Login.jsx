import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { erroresDeCampos, mensajeDeError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import { validarEmail, validarPasswordLogin } from '../utils/validaciones'

export default function Login() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Si ya hay sesión, no tiene sentido ver el login
  if (usuario) return <Navigate to="/" replace />

  const validar = (campo, valor) =>
    campo === 'email' ? validarEmail(valor) : validarPasswordLogin(valor)

  const cambiar = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrorGeneral('')
    setErrores((prev) => ({ ...prev, [name]: validar(name, value) }))
  }

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = {
      email: validar('email', form.email),
      password: validar('password', form.password),
    }
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setEnviando(true)
    setErrorGeneral('')
    try {
      await login(form.email.trim(), form.password)
      navigate('/', { replace: true })
    } catch (error) {
      setErrores((prev) => ({ ...prev, ...erroresDeCampos(error) }))
      setErrorGeneral(mensajeDeError(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="h3 text-biblio mb-1">Bienvenido</h1>
      <p className="text-muted mb-4">Inicia sesión para continuar</p>

      {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

      <Form onSubmit={enviar} noValidate>
        <Form.Group className="mb-3" controlId="login-email">
          <Form.Label>Correo electrónico</Form.Label>
          <Form.Control
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={cambiar}
            isInvalid={!!errores.email}
          />
          <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4" controlId="login-password">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            name="password"
            autoComplete="current-password"
            value={form.password}
            onChange={cambiar}
            isInvalid={!!errores.password}
          />
          <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
        </Form.Group>

        <Button type="submit" className="btn-biblio w-100" disabled={enviando}>
          {enviando && <Spinner animation="border" size="sm" className="me-2" />}
          Iniciar sesión
        </Button>
      </Form>

      <div className="text-center small mt-4">
        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
        <br />
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </div>
    </AuthLayout>
  )
}