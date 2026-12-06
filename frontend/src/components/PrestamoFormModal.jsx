import { useEffect, useState } from 'react'
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap'
import api, { erroresDeCampos, mensajeDeError } from '../api/axios'
import BuscadorSeleccion from './BuscadorSeleccion'

function validarDias(valor) {
  const n = Number(valor)
  if (valor === '' || !Number.isInteger(n) || n < 1 || n > 30) return 'Debe ser un entero entre 1 y 30'
  return ''
}

const buscarLectores = (texto) =>
  api.get('/prestamos/lectores', { params: texto ? { busqueda: texto } : {} }).then(({ data }) => data)

// Solo libros con ejemplares disponibles
const buscarLibros = (texto) =>
  api
    .get('/libros', { params: { disponible: true, size: 10, ...(texto ? { busqueda: texto } : {}) } })
    .then(({ data }) => data.contenido)

export default function PrestamoFormModal({ show, onCerrar, onGuardado }) {
  const [lector, setLector] = useState(null)
  const [libro, setLibro] = useState(null)
  const [dias, setDias] = useState('14')
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!show) return
    setLector(null)
    setLibro(null)
    setDias('14')
    setErrores({})
    setErrorGeneral('')
  }, [show])

  const elegirLector = (item) => {
    setLector(item)
    setErrores((prev) => ({ ...prev, lector: item ? '' : 'Selecciona un lector' }))
  }

  const elegirLibro = (item) => {
    setLibro(item)
    setErrores((prev) => ({ ...prev, libro: item ? '' : 'Selecciona un libro' }))
  }

  const cambiarDias = (e) => {
    setDias(e.target.value)
    setErrores((prev) => ({ ...prev, dias: validarDias(e.target.value) }))
  }

  const guardar = async (e) => {
    e.preventDefault()
    const nuevos = {
      lector: lector ? '' : 'Selecciona un lector',
      libro: libro ? '' : 'Selecciona un libro',
      dias: validarDias(dias),
    }
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    setGuardando(true)
    setErrorGeneral('')
    try {
      await api.post('/prestamos', { usuarioId: lector.id, libroId: libro.id, dias: Number(dias) })
      onGuardado('Préstamo registrado correctamente')
    } catch (error) {
      // 422 = regla de negocio (sin ejemplares, préstamo duplicado, máximo de 3...)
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
          <Modal.Title as="h5">Registrar préstamo</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <BuscadorSeleccion
            id="prestamo-lector"
            etiqueta="Lector"
            placeholder="Busca por nombre o correo..."
            buscar={buscarLectores}
            titulo={(l) => l.nombre}
            subtitulo={(l) => l.email}
            valor={lector}
            onCambiar={elegirLector}
            error={errores.lector}
          />

          <BuscadorSeleccion
            id="prestamo-libro"
            etiqueta="Libro (solo disponibles)"
            placeholder="Busca por título, ISBN o autor..."
            buscar={buscarLibros}
            titulo={(l) => l.titulo}
            subtitulo={(l) => `${l.autores.map((a) => a.nombre).join(', ')} — ${l.ejemplaresDisponibles} disponible(s)`}
            valor={libro}
            onCambiar={elegirLibro}
            error={errores.libro}
          />

          <Form.Group controlId="prestamo-dias">
            <Form.Label>Días de préstamo</Form.Label>
            <Form.Control
              type="number"
              min="1"
              max="30"
              value={dias}
              onChange={cambiarDias}
              isInvalid={!!errores.dias}
            />
            <Form.Control.Feedback type="invalid">{errores.dias}</Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" className="btn-biblio" disabled={guardando}>
            {guardando && <Spinner animation="border" size="sm" className="me-2" />}
            Registrar
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}