import { useEffect, useState } from 'react'
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap'
import api, { erroresDeCampos, mensajeDeError } from '../api/axios'

const VACIO = {
  titulo: '',
  isbn: '',
  categoria: '',
  anio: '',
  ejemplaresTotales: '1',
  autoresIds: [],
}

function validarCampo(campo, valor) {
  switch (campo) {
    case 'titulo':
      if (!valor.trim()) return 'El título es obligatorio'
      if (valor.trim().length > 200) return 'Máximo 200 caracteres'
      return ''
    case 'isbn':
      if (!valor.trim()) return 'El ISBN es obligatorio'
      if (valor.trim().length > 20) return 'Máximo 20 caracteres'
      return ''
    case 'categoria':
      if (!valor.trim()) return 'La categoría es obligatoria'
      if (valor.trim().length > 60) return 'Máximo 60 caracteres'
      return ''
    case 'anio': {
      if (valor === '') return ''
      const n = Number(valor)
      const actual = new Date().getFullYear()
      if (!Number.isInteger(n) || n < 1000 || n > actual) return `Año válido entre 1000 y ${actual}`
      return ''
    }
    case 'ejemplaresTotales': {
      const n = Number(valor)
      if (valor === '' || !Number.isInteger(n) || n < 1) return 'Debe ser un entero mayor o igual a 1'
      if (n > 999) return 'Máximo 999'
      return ''
    }
    case 'autoresIds':
      return valor.length === 0 ? 'Selecciona al menos un autor' : ''
    default:
      return ''
  }
}

const CAMPOS = ['titulo', 'isbn', 'categoria', 'anio', 'ejemplaresTotales', 'autoresIds']

export default function LibroFormModal({ show, libro, autores, onCerrar, onGuardado }) {
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Cada vez que se abre, se carga el libro a editar o el formulario vacío
  useEffect(() => {
    if (!show) return
    setErrores({})
    setErrorGeneral('')
    setForm(
      libro
        ? {
            titulo: libro.titulo,
            isbn: libro.isbn,
            categoria: libro.categoria,
            anio: libro.anio ?? '',
            ejemplaresTotales: String(libro.ejemplaresTotales),
            autoresIds: libro.autores.map((a) => a.id),
          }
        : VACIO,
    )
  }, [show, libro])

  const cambiar = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErrores((prev) => ({ ...prev, [campo]: validarCampo(campo, valor) }))
  }

  const cambiarAutores = (e) => {
    const ids = Array.from(e.target.selectedOptions).map((o) => Number(o.value))
    cambiar('autoresIds', ids)
  }

  const guardar = async (e) => {
    e.preventDefault()
    const nuevos = {}
    CAMPOS.forEach((c) => {
      nuevos[c] = validarCampo(c, form[c])
    })
    setErrores(nuevos)
    if (Object.values(nuevos).some(Boolean)) return

    const cuerpo = {
      titulo: form.titulo.trim(),
      isbn: form.isbn.trim(),
      categoria: form.categoria.trim(),
      anio: form.anio === '' ? null : Number(form.anio),
      ejemplaresTotales: Number(form.ejemplaresTotales),
      autoresIds: form.autoresIds,
    }

    setGuardando(true)
    setErrorGeneral('')
    try {
      if (libro) await api.put(`/libros/${libro.id}`, cuerpo)
      else await api.post('/libros', cuerpo)
      onGuardado(libro ? 'Libro actualizado correctamente' : 'Libro creado correctamente')
    } catch (error) {
      // Errores de validación del backend (400) se muestran bajo cada campo
      setErrores((prev) => ({ ...prev, ...erroresDeCampos(error) }))
      setErrorGeneral(mensajeDeError(error))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal show={show} onHide={guardando ? () => {} : onCerrar} centered size="lg">
      <Form onSubmit={guardar} noValidate>
        <Modal.Header closeButton={!guardando}>
          <Modal.Title as="h5">{libro ? 'Editar libro' : 'Nuevo libro'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <Form.Group className="mb-3" controlId="libro-titulo">
            <Form.Label>Título</Form.Label>
            <Form.Control
              value={form.titulo}
              onChange={(e) => cambiar('titulo', e.target.value)}
              isInvalid={!!errores.titulo}
            />
            <Form.Control.Feedback type="invalid">{errores.titulo}</Form.Control.Feedback>
          </Form.Group>

          <div className="row">
            <Form.Group className="mb-3 col-md-6" controlId="libro-isbn">
              <Form.Label>ISBN</Form.Label>
              <Form.Control
                value={form.isbn}
                onChange={(e) => cambiar('isbn', e.target.value)}
                isInvalid={!!errores.isbn}
              />
              <Form.Control.Feedback type="invalid">{errores.isbn}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 col-md-6" controlId="libro-categoria">
              <Form.Label>Categoría</Form.Label>
              <Form.Control
                value={form.categoria}
                onChange={(e) => cambiar('categoria', e.target.value)}
                isInvalid={!!errores.categoria}
              />
              <Form.Control.Feedback type="invalid">{errores.categoria}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 col-md-6" controlId="libro-anio">
              <Form.Label>Año de publicación (opcional)</Form.Label>
              <Form.Control
                type="number"
                value={form.anio}
                onChange={(e) => cambiar('anio', e.target.value)}
                isInvalid={!!errores.anio}
              />
              <Form.Control.Feedback type="invalid">{errores.anio}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 col-md-6" controlId="libro-ejemplares">
              <Form.Label>Ejemplares totales</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={form.ejemplaresTotales}
                onChange={(e) => cambiar('ejemplaresTotales', e.target.value)}
                isInvalid={!!errores.ejemplaresTotales}
              />
              <Form.Control.Feedback type="invalid">{errores.ejemplaresTotales}</Form.Control.Feedback>
            </Form.Group>
          </div>

          <Form.Group controlId="libro-autores">
            <Form.Label>Autores</Form.Label>
            <Form.Select
              multiple
              htmlSize={6}
              value={form.autoresIds.map(String)}
              onChange={cambiarAutores}
              isInvalid={!!errores.autoresIds}
            >
              {autores.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errores.autoresIds}</Form.Control.Feedback>
            <Form.Text muted>Mantén Ctrl (o Cmd) para elegir varios.</Form.Text>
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