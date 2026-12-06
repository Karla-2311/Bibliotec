import { useEffect, useState } from 'react'
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap'
import api, { erroresDeCampos, mensajeDeError } from '../api/axios'
import {
  validarEmail,
  validarNombre,
  validarPasswordNueva,
  validarTelefono,
} from '../utils/validaciones'

const VACIO = { nombre: '', email: '', telefono: '', rol: '', password: '' }

export default function UsuarioFormModal({ show, usuario, roles, esUnoMismo, onCerrar, onGuardado }) {
  const editando = !!usuario
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!show) return
    setErrores({})
    setErrorGeneral('')
    setForm(
      usuario
        ? {
            nombre: usuario.nombre,
            email: usuario.email,
            telefono: usuario.telefono ?? '',
            rol: usuario.rol,
            password: '',
          }
        : VACIO,
    )
  }, [show, usuario])

  const validar = (campo, valor) => {
    switch (campo) {
      case 'nombre':
        return validarNombre(valor)
      case 'email':
        return validarEmail(valor)
      case 'telefono':
        return validarTelefono(valor)
      case 'rol':
        return valor ? '' : 'Selecciona un rol'
      case 'password':
        // Al editar, vacía = no cambiar
        if (editando && valor === '') return ''
        return validarPasswordNueva(valor)
      default:
        return ''
    }
  }

  const cambiar = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrores((prev) => ({ ...prev, [name]: validar(name, value) }))
  }

  const guardar = async (e) => {
    e.preventDefault()
    const nuevos = {}
    Object.keys(VACIO).forEach((c) => {
      nuevos[c] = validar(c, form[c])
    })
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    const cuerpo = {
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      rol: form.rol,
      password: form.password,
    }

    setGuardando(true)
    setErrorGeneral('')
    try {
      const { data } = editando
        ? await api.put(`/usuarios/${usuario.id}`, cuerpo)
        : await api.post('/usuarios', cuerpo)
      onGuardado(editando ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente', data)
    } catch (error) {
      setErrores((prev) => ({ ...prev, ...erroresDeCampos(error) }))
      setErrorGeneral(mensajeDeError(error))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal show={show} onHide={guardando ? () => {} : onCerrar} centered>
      <Form onSubmit={guardar} noValidate>
        <Modal.Header closeButton={!guardando}>
          <Modal.Title as="h5">{editando ? 'Editar usuario' : 'Nuevo usuario'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}
          {esUnoMismo && (
            <Alert variant="info" className="py-2">
              Es tu propia cuenta: no puedes cambiar tu correo ni tu rol.
            </Alert>
          )}

          <Form.Group className="mb-3" controlId="usr-nombre">
            <Form.Label>Nombre completo</Form.Label>
            <Form.Control name="nombre" value={form.nombre} onChange={cambiar} isInvalid={!!errores.nombre} />
            <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="usr-email">
            <Form.Label>Correo electrónico</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={form.email}
              onChange={cambiar}
              disabled={esUnoMismo}
              isInvalid={!!errores.email}
            />
            <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="usr-telefono">
            <Form.Label>Teléfono</Form.Label>
            <Form.Control
              name="telefono"
              inputMode="numeric"
              value={form.telefono}
              onChange={cambiar}
              isInvalid={!!errores.telefono}
            />
            <Form.Control.Feedback type="invalid">{errores.telefono}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="usr-rol">
            <Form.Label>Rol</Form.Label>
            <Form.Select
              name="rol"
              value={form.rol}
              onChange={cambiar}
              disabled={esUnoMismo}
              isInvalid={!!errores.rol}
            >
              <option value="">Selecciona un rol</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errores.rol}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="usr-password">
            <Form.Label>{editando ? 'Contraseña nueva (opcional)' : 'Contraseña'}</Form.Label>
            <Form.Control
              type="password"
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={cambiar}
              isInvalid={!!errores.password}
            />
            <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
            <Form.Text muted>
              {editando
                ? 'Déjala vacía para conservar la actual. '
                : ''}
              Mínimo 8 caracteres, una mayúscula, un número y un carácter especial.
            </Form.Text>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" className="btn-biblio" disabled={guardando}>
            {guardando && <Spinner animation="border" size="sm" className="me-2" />}
            Guardar
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}