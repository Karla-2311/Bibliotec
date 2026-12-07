import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap'
import api, { mensajeDeError } from '../api/axios'
import { validarEmail } from '../utils/validaciones'

export default function Recuperar() {
  const [email, setEmail] = useState('')
  const [errorEmail, setErrorEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [errorGeneral, setErrorGeneral] = useState('')

  const cambiar = (e) => {
    setEmail(e.target.value)
    setErrorEmail(validarEmail(e.target.value))
    setErrorGeneral('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    const error = validarEmail(email)
    setErrorEmail(error)
    if (error) return

    setEnviando(true)
    setErrorGeneral('')
    try {
      const { data } = await api.post('/auth/recuperar', { email: email.trim() })
      setMensaje(data.mensaje)
    } catch (err) {
      setErrorGeneral(mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login-wrapper">
      <Card className="login-card shadow">
        <Card.Body className="p-4">
          <h1 className="h4 text-biblio text-center mb-1">
            <i className="bi bi-key text-dorado me-2" />
            Recuperar contraseña
          </h1>
          <p className="text-muted text-center small mb-4">
            Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.
          </p>

          {mensaje ? (
            <Alert variant="success">{mensaje}</Alert>
          ) : (
            <>
              {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}
              <Form onSubmit={enviar} noValidate>
                <Form.Group className="mb-4" controlId="rec-email">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={cambiar}
                    isInvalid={!!errorEmail}
                  />
                  <Form.Control.Feedback type="invalid">{errorEmail}</Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" className="btn-biblio w-100" disabled={enviando}>
                  {enviando && <Spinner animation="border" size="sm" className="me-2" />}
                  Enviar enlace
                </Button>
              </Form>
            </>
          )}

          <p className="text-center small mt-3 mb-0">
            <Link to="/login">Volver a iniciar sesión</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  )
}