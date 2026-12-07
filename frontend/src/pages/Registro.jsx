import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap'
import { erroresDeCampos, mensajeDeError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import {
  validarConfirmacion,
  validarEmail,
  validarNombre,
  validarPasswordNueva,
  validarTelefono,
} from '../utils/validaciones'

const VACIO = { nombre: '', email: '', telefono: '', password: '', confirmar: '' }

function validar(campo, valor, todos) {
  switch (campo) {
    case 'nombre':
      return validarNombre(valor)
    case 'email':
      return validarEmail(valor)
    case 'telefono':
      return validarTelefono(valor)
    case 'password':
      return validarPasswordNueva(valor)
    case 'confirmar':
      return validarConfirmacion(todos.password, valor)
    default:
      return ''
  }
}

export default function Registro() {
  const { registro } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    const { name, value } = e.target
    const nuevo = { ...form, [name]: value }
    setForm(nuevo)
    setErrorGeneral('')
    setErrores((prev) => ({
      ...prev,
      [name]: validar(name, value, nuevo),
      ...(name === 'password' && nuevo.confirmar
        ? { confirmar: validar('confirmar', nuevo.confirmar, nuevo) }
        : {}),
    }))
  }

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = {}
    Object.keys(VACIO).forEach((c) => {
      nuevos[c] = validar(c, form[c], form)
    })
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setEnviando(true)
    setErrorGeneral('')
    try {
      await registro({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        telefono: form.telefono.trim(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (error) {
      if (error.response?.status === 409) {
        // Correo ya registrado: se muestra bajo el campo
        setErrores((prev) => ({ ...prev, email: mensajeDeError(error) }))
      } else {
        setErrores((prev) => ({ ...prev, ...erroresDeCampos(error) }))
        setErrorGeneral(mensajeDeError(error))
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login-wrapper">
      <Card className="login-card shadow">
        <Card.Body className="p-4">
          <h1 className="h4 text-biblio text-center mb-1">
            <i className="bi bi-book-half text-dorado me-2" />
            Crear cuenta
          </h1>
          <p className="text-muted text-center small mb-4">Regístrate como lector de BiblioTec</p>

          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <Form onSubmit={enviar} noValidate>
            <Form.Group className="mb-3" controlId="reg-nombre">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control name="nombre" value={form.nombre} onChange={cambiar} isInvalid={!!errores.nombre} />
              <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="reg-email">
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

            <Form.Group className="mb-3" controlId="reg-telefono">
              <Form.Label>Teléfono (10 dígitos)</Form.Label>
              <Form.Control
                name="telefono"
                inputMode="numeric"
                value={form.telefono}
                onChange={cambiar}
                isInvalid={!!errores.telefono}
              />
              <Form.Control.Feedback type="invalid">{errores.telefono}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="reg-password">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={cambiar}
                isInvalid={!!errores.password}
              />
              <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
              <Form.Text muted>Mínimo 8 caracteres, una mayúscula, un número y un carácter especial.</Form.Text>
            </Form.Group>

            <Form.Group className="mb-4" controlId="reg-confirmar">
              <Form.Label>Confirmar contraseña</Form.Label>
              <Form.Control
                type="password"
                name="confirmar"
                autoComplete="new-password"
                value={form.confirmar}
                onChange={cambiar}
                isInvalid={!!errores.confirmar}
              />
              <Form.Control.Feedback type="invalid">{errores.confirmar}</Form.Control.Feedback>
            </Form.Group>

            <Button type="submit" className="btn-biblio w-100" disabled={enviando}>
              {enviando && <Spinner animation="border" size="sm" className="me-2" />}
              Crear cuenta
            </Button>
          </Form>

          <p className="text-center small mt-3 mb-0">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  )
}