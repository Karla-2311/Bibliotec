import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import api, { erroresDeCampos, mensajeDeError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import {
  validarConfirmacion,
  validarNombre,
  validarPasswordLogin,
  validarPasswordNueva,
  validarTelefono,
} from '../utils/validaciones'

const validadoresDatos = { nombre: validarNombre, telefono: validarTelefono }

function validarPass(campo, valor, todos) {
  if (campo === 'actual') return validarPasswordLogin(valor)
  if (campo === 'nueva') return validarPasswordNueva(valor)
  if (campo === 'confirmar') return validarConfirmacion(todos.nueva, valor)
  return ''
}

export default function Perfil() {
  const { usuario, actualizarUsuario } = useAuth()

  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [email, setEmail] = useState('')

  const [datos, setDatos] = useState({ nombre: '', telefono: '' })
  const [erroresDatos, setErroresDatos] = useState({})
  const [msgDatos, setMsgDatos] = useState(null)
  const [guardandoDatos, setGuardandoDatos] = useState(false)

  const [pass, setPass] = useState({ actual: '', nueva: '', confirmar: '' })
  const [erroresPass, setErroresPass] = useState({})
  const [msgPass, setMsgPass] = useState(null)
  const [guardandoPass, setGuardandoPass] = useState(false)

  useEffect(() => {
    let cancelado = false
    api
      .get('/perfil')
      .then(({ data }) => {
        if (cancelado) return
        setEmail(data.email)
        setDatos({ nombre: data.nombre, telefono: data.telefono ?? '' })
      })
      .catch((error) => {
        if (!cancelado) setErrorCarga(mensajeDeError(error))
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [])

  // ---------- Datos personales ----------
  const cambiarDato = (e) => {
    const { name, value } = e.target
    setDatos((prev) => ({ ...prev, [name]: value }))
    setMsgDatos(null)
    setErroresDatos((prev) => ({ ...prev, [name]: validadoresDatos[name](value) }))
  }

  const guardarDatos = async (e) => {
    e.preventDefault()
    const nuevos = {
      nombre: validarNombre(datos.nombre),
      telefono: validarTelefono(datos.telefono),
    }
    setErroresDatos(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setGuardandoDatos(true)
    setMsgDatos(null)
    try {
      const { data } = await api.put('/perfil', {
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
      })
      actualizarUsuario({ nombre: data.nombre })
      setMsgDatos({ tipo: 'success', texto: 'Tus datos se guardaron correctamente' })
    } catch (error) {
      setErroresDatos((prev) => ({ ...prev, ...erroresDeCampos(error) }))
      setMsgDatos({ tipo: 'danger', texto: mensajeDeError(error) })
    } finally {
      setGuardandoDatos(false)
    }
  }

  // ---------- Cambio de contraseña ----------
  const cambiarPass = (e) => {
    const { name, value } = e.target
    const nuevo = { ...pass, [name]: value }
    setPass(nuevo)
    setMsgPass(null)
    setErroresPass((prev) => ({
      ...prev,
      [name]: validarPass(name, value, nuevo),
      ...(name === 'nueva' && nuevo.confirmar
        ? { confirmar: validarPass('confirmar', nuevo.confirmar, nuevo) }
        : {}),
    }))
  }

  const guardarPass = async (e) => {
    e.preventDefault()
    const nuevos = {
      actual: validarPass('actual', pass.actual, pass),
      nueva: validarPass('nueva', pass.nueva, pass),
      confirmar: validarPass('confirmar', pass.confirmar, pass),
    }
    setErroresPass(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setGuardandoPass(true)
    setMsgPass(null)
    try {
      await api.put('/perfil/password', { actual: pass.actual, nueva: pass.nueva })
      setPass({ actual: '', nueva: '', confirmar: '' })
      setErroresPass({})
      setMsgPass({ tipo: 'success', texto: 'Tu contraseña se cambió correctamente' })
    } catch (error) {
      if (error.response?.status === 422) {
        // Es el caso "contraseña actual incorrecta"
        setErroresPass((prev) => ({ ...prev, actual: mensajeDeError(error) }))
      } else {
        setErroresPass((prev) => ({ ...prev, ...erroresDeCampos(error) }))
        setMsgPass({ tipo: 'danger', texto: mensajeDeError(error) })
      }
    } finally {
      setGuardandoPass(false)
    }
  }

  if (cargando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <p className="text-muted mt-2">Cargando tu perfil...</p>
      </div>
    )
  }

  if (errorCarga) {
    return <Alert variant="danger">{errorCarga}</Alert>
  }

  return (
    <>
      <div className="d-flex align-items-center gap-3 mb-4">
        <Avatar nombre={usuario.nombre} size={64} />
        <div>
          <h1 className="h3 text-biblio mb-0">{usuario.nombre}</h1>
          <Badge bg="secondary">{usuario.rol}</Badge>
        </div>
      </div>

      <Row className="g-4">
        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Card.Title className="h5 mb-3">Mis datos</Card.Title>
              {msgDatos && <Alert variant={msgDatos.tipo}>{msgDatos.texto}</Alert>}

              <Form onSubmit={guardarDatos} noValidate>
                <Form.Group className="mb-3" controlId="perfil-email">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control type="email" value={email} readOnly disabled />
                </Form.Group>

                <Form.Group className="mb-3" controlId="perfil-nombre">
                  <Form.Label>Nombre completo</Form.Label>
                  <Form.Control
                    name="nombre"
                    value={datos.nombre}
                    onChange={cambiarDato}
                    isInvalid={!!erroresDatos.nombre}
                  />
                  <Form.Control.Feedback type="invalid">{erroresDatos.nombre}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4" controlId="perfil-telefono">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control
                    name="telefono"
                    inputMode="numeric"
                    value={datos.telefono}
                    onChange={cambiarDato}
                    isInvalid={!!erroresDatos.telefono}
                  />
                  <Form.Control.Feedback type="invalid">{erroresDatos.telefono}</Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" className="btn-biblio" disabled={guardandoDatos}>
                  {guardandoDatos && <Spinner animation="border" size="sm" className="me-2" />}
                  Guardar cambios
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Card.Title className="h5 mb-3">Cambiar contraseña</Card.Title>
              {msgPass && <Alert variant={msgPass.tipo}>{msgPass.texto}</Alert>}

              <Form onSubmit={guardarPass} noValidate>
                <Form.Group className="mb-3" controlId="pass-actual">
                  <Form.Label>Contraseña actual</Form.Label>
                  <Form.Control
                    type="password"
                    name="actual"
                    autoComplete="current-password"
                    value={pass.actual}
                    onChange={cambiarPass}
                    isInvalid={!!erroresPass.actual}
                  />
                  <Form.Control.Feedback type="invalid">{erroresPass.actual}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="pass-nueva">
                  <Form.Label>Contraseña nueva</Form.Label>
                  <Form.Control
                    type="password"
                    name="nueva"
                    autoComplete="new-password"
                    value={pass.nueva}
                    onChange={cambiarPass}
                    isInvalid={!!erroresPass.nueva}
                  />
                  <Form.Control.Feedback type="invalid">{erroresPass.nueva}</Form.Control.Feedback>
                  <Form.Text muted>
                    Mínimo 8 caracteres, una mayúscula, un número y un carácter especial.
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-4" controlId="pass-confirmar">
                  <Form.Label>Confirmar contraseña nueva</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmar"
                    autoComplete="new-password"
                    value={pass.confirmar}
                    onChange={cambiarPass}
                    isInvalid={!!erroresPass.confirmar}
                  />
                  <Form.Control.Feedback type="invalid">{erroresPass.confirmar}</Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" className="btn-biblio" disabled={guardandoPass}>
                  {guardandoPass && <Spinner animation="border" size="sm" className="me-2" />}
                  Cambiar contraseña
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  )
}