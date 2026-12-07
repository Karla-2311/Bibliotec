import { useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { erroresDeCampos, mensajeDeError } from '../api/axios'
import { validarEmail, validarPasswordLogin } from '../utils/validaciones'

const validadores = {
  email: validarEmail,
  password: validarPasswordLogin,
}

export default function Login() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()

  const [valores, setValores] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const [errorGeneral, setErrorGeneral] = useState('')

  // Si ya hay sesión, no tiene sentido ver el login
  if (usuario) return <Navigate to="/" replace />

  // Validación en tiempo real (al escribir y al salir del campo)
  const validarCampo = (e) => {
    const { name, value } = e.target
    setErrores((prev) => ({ ...prev, [name]: validadores[name](value) }))
  }

  const cambiar = (e) => {
    const { name, value } = e.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErrorGeneral('')
    validarCampo(e)
  }

  const enviar = async (e) => {
    e.preventDefault()

    // Validación al intentar enviar
    const nuevosErrores = {
      email: validarEmail(valores.email),
      password: validarPasswordLogin(valores.password),
    }
    setErrores(nuevosErrores)
    if (Object.values(nuevosErrores).some(Boolean)) return

    setCargando(true)
    setErrorGeneral('')
    try {
      await login(valores.email.trim(), valores.password)
      navigate('/', { replace: true })
    } catch (error) {
      setErrores((prev) => ({ ...prev, ...erroresDeCampos(error) }))
      setErrorGeneral(mensajeDeError(error))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="login-wrapper">
      <Card className="login-card shadow-sm">
        <Card.Body className="p-4">
          <h1 className="h3 text-center mb-1 text-biblio">BiblioTec</h1>
          <p className="text-center text-muted mb-4">Inicia sesión para continuar</p>

          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <Form onSubmit={enviar} noValidate>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                name="email"
                autoComplete="username"
                value={valores.email}
                onChange={cambiar}
                onBlur={validarCampo}
                isInvalid={!!errores.email}
              />
              <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-4" controlId="password">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                name="password"
                autoComplete="current-password"
                value={valores.password}
                onChange={cambiar}
                onBlur={validarCampo}
                isInvalid={!!errores.password}
              />
              <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
            </Form.Group>

            <Button type="submit" className="btn-biblio w-100" disabled={cargando}>
              {cargando ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Ingresando...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </Button>
          </Form>
        </Card.Body>
        <div className="text-center small mt-3">
  <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
  <br />
  ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
</div>
      </Card>
    </div>
  )
}