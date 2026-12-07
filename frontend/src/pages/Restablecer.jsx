import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap'
import api, { erroresDeCampos, mensajeDeError } from '../api/axios'
import { validarConfirmacion, validarPasswordNueva } from '../utils/validaciones'

export default function Restablecer() {
  const [params] = useSearchParams()
  const token = params.get('token')

  const [form, setForm] = useState({ password: '', confirmar: '' })
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState('')
  const [errorGeneral, setErrorGeneral] = useState('')

  const validar = (campo, valor, todos) =>
    campo === 'password' ? validarPasswordNueva(valor) : validarConfirmacion(todos.password, valor)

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
    const nuevos = {
      password: validar('password', form.password, form),
      confirmar: validar('confirmar', form.confirmar, form),
    }
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setEnviando(true)
    setErrorGeneral('')
    try {
      const { data } = await api.post('/auth/restablecer', { token, password: form.password })
      setExito(data.mensaje)
    } catch (err) {
      // 422 = enlace inválido, vencido o ya usado
      setErrores((prev) => ({ ...prev, ...erroresDeCampos(err) }))
      setErrorGeneral(mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login-wrapper">
      <Card className="login-card shadow">
        <Card.Body className="p-4">
          <h1 className="h4 text-biblio text-center mb-4">
            <i className="bi bi-shield-lock text-dorado me-2" />
            Nueva contraseña
          </h1>

          {!token && (
            <Alert variant="danger">
              El enlace no es válido. <Link to="/recuperar">Solicita uno nuevo</Link>.
            </Alert>
          )}

          {token && exito && (
            <>
              <Alert variant="success">{exito}</Alert>
              <Link to="/login" className="btn btn-biblio w-100">
                Ir a iniciar sesión
              </Link>
            </>
          )}

          {token && !exito && (
            <>
              {errorGeneral && (
                <Alert variant="danger">
                  {errorGeneral} <Link to="/recuperar">Solicitar otro enlace</Link>
                </Alert>
              )}

              <Form onSubmit={enviar} noValidate>
                <Form.Group className="mb-3" controlId="rest-password">
                  <Form.Label>Contraseña nueva</Form.Label>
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

                <Form.Group className="mb-4" controlId="rest-confirmar">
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
                  Guardar contraseña
                </Button>
              </Form>
            </>
          )}
        </Card.Body>
      </Card>
    </div>
  )
}