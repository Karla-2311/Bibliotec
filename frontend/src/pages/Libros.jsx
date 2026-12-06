import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Col, Form, Row, Spinner, Table } from 'react-bootstrap'
import api, { mensajeDeError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ConfirmModal from '../components/ConfirmModal'
import Paginacion from '../components/Paginacion'
import LibroFormModal from '../components/LibroFormModal'

const TAMANIO = 10

export default function Libros() {
  const { usuario } = useAuth()
  const esAdmin = usuario.rol === 'ADMIN'

  // Los filtros viven en la URL: /libros?busqueda=...&categoria=...&page=1
  const [params, setParams] = useSearchParams()
  const busqueda = params.get('busqueda') ?? ''
  const categoria = params.get('categoria') ?? ''
  const disponible = params.get('disponible') ?? ''
  const pagina = Number(params.get('page') ?? 0)
  const sortBy = params.get('sortBy') ?? 'titulo'
  const dir = params.get('dir') ?? 'asc'

  const [texto, setTexto] = useState(busqueda)
  const [resultado, setResultado] = useState(null)
  const [categorias, setCategorias] = useState([])
  const [autores, setAutores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState(null)
  const [recarga, setRecarga] = useState(0)

  const [formAbierto, setFormAbierto] = useState(false)
  const [libroEditar, setLibroEditar] = useState(null)
  const [libroEliminar, setLibroEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // Actualiza uno o varios parámetros de la URL
  const actualizarParams = useCallback(
    (cambios, reiniciarPagina = true) => {
      setParams(
        (prev) => {
          const nuevo = new URLSearchParams(prev)
          Object.entries(cambios).forEach(([k, v]) => {
            if (v === '' || v === null || v === undefined) nuevo.delete(k)
            else nuevo.set(k, v)
          })
          if (reiniciarPagina) nuevo.delete('page')
          return nuevo
        },
        { replace: true },
      )
    },
    [setParams],
  )

  // Búsqueda con espera de 400 ms
  useEffect(() => {
    if (texto === busqueda) return
    const t = setTimeout(() => actualizarParams({ busqueda: texto.trim() }), 400)
    return () => clearTimeout(t)
  }, [texto, busqueda, actualizarParams])

  // Datos para el filtro de categorías y el selector de autores
  useEffect(() => {
    api.get('/libros/categorias').then(({ data }) => setCategorias(data)).catch(() => {})
    if (esAdmin) {
      api.get('/autores').then(({ data }) => setAutores(data)).catch(() => {})
    }
  }, [esAdmin, recarga])

  // Pide al servidor SOLO la página actual con los filtros aplicados
  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError('')

    const query = { page: pagina, size: TAMANIO, sortBy, dir }
    if (busqueda) query.busqueda = busqueda
    if (categoria) query.categoria = categoria
    if (disponible) query.disponible = disponible

    api
      .get('/libros', { params: query })
      .then(({ data }) => {
        if (!cancelado) setResultado(data)
      })
      .catch((e) => {
        if (!cancelado) setError(mensajeDeError(e))
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [busqueda, categoria, disponible, pagina, sortBy, dir, recarga])

  const ordenarPor = (campo) => {
    if (sortBy === campo) actualizarParams({ dir: dir === 'asc' ? 'desc' : 'asc' }, false)
    else actualizarParams({ sortBy: campo, dir: 'asc' }, false)
  }

  const iconoOrden = (campo) =>
    sortBy === campo ? (
      <i className={`bi ms-1 ${dir === 'asc' ? 'bi-sort-up' : 'bi-sort-down'}`} />
    ) : null

  const limpiarFiltros = () => {
    setTexto('')
    setParams({}, { replace: true })
  }

  const abrirNuevo = () => {
    setLibroEditar(null)
    setFormAbierto(true)
  }

  const abrirEditar = (libro) => {
    setLibroEditar(libro)
    setFormAbierto(true)
  }

  const alGuardar = (mensaje) => {
    setFormAbierto(false)
    setAviso({ tipo: 'success', texto: mensaje })
    setRecarga((n) => n + 1)
  }

  const eliminar = async () => {
    setEliminando(true)
    try {
      await api.delete(`/libros/${libroEliminar.id}`)
      setAviso({ tipo: 'success', texto: 'Libro eliminado correctamente' })
      // Si era el único de la última página, regresa una página
      if (resultado.contenido.length === 1 && pagina > 0) {
        actualizarParams({ page: pagina - 1 }, false)
      }
      setRecarga((n) => n + 1)
    } catch (e) {
      // Por ejemplo 422/409: tiene préstamos asociados
      setAviso({ tipo: 'danger', texto: mensajeDeError(e) })
    } finally {
      setEliminando(false)
      setLibroEliminar(null)
    }
  }

  const hayFiltros = busqueda || categoria || disponible

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 text-biblio mb-0">Libros</h1>
        {esAdmin && (
          <Button className="btn-biblio" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-1" />
            Nuevo libro
          </Button>
        )}
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} dismissible onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      {/* Filtros */}
      <Row className="g-2 mb-3">
        <Col md={5}>
          <Form.Control
            type="search"
            placeholder="Buscar por título, ISBN o autor..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label="Buscar"
          />
        </Col>
        <Col sm={6} md={3}>
          <Form.Select
            value={categoria}
            onChange={(e) => actualizarParams({ categoria: e.target.value })}
            aria-label="Categoría"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col sm={6} md={2}>
          <Form.Select
            value={disponible}
            onChange={(e) => actualizarParams({ disponible: e.target.value })}
            aria-label="Disponibilidad"
          >
            <option value="">Todos</option>
            <option value="true">Disponibles</option>
            <option value="false">Agotados</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Button variant="outline-secondary" className="w-100" onClick={limpiarFiltros} disabled={!hayFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="table-responsive bg-white rounded shadow-sm">
        <Table hover className="mb-0 align-middle">
          <thead>
            <tr>
              <th role="button" onClick={() => ordenarPor('titulo')}>
                Título{iconoOrden('titulo')}
              </th>
              <th>Autores</th>
              <th role="button" onClick={() => ordenarPor('categoria')}>
                Categoría{iconoOrden('categoria')}
              </th>
              <th role="button" onClick={() => ordenarPor('anio')}>
                Año{iconoOrden('anio')}
              </th>
              <th>Disponibles</th>
              {esAdmin && <th className="text-end">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={esAdmin ? 6 : 5} className="text-center py-5">
                  <Spinner animation="border" role="status" />
                  <div className="text-muted mt-2">Cargando libros...</div>
                </td>
              </tr>
            )}

            {!cargando && resultado?.contenido.length === 0 && (
              <tr>
                <td colSpan={esAdmin ? 6 : 5} className="text-center text-muted py-5">
                  No se encontraron libros con esos filtros.
                </td>
              </tr>
            )}

            {!cargando &&
              resultado?.contenido.map((libro) => (
                <tr key={libro.id}>
                  <td>
                    <div className="fw-semibold">{libro.titulo}</div>
                    <div className="small text-muted">ISBN {libro.isbn}</div>
                  </td>
                  <td>{libro.autores.map((a) => a.nombre).join(', ')}</td>
                  <td>{libro.categoria}</td>
                  <td>{libro.anio ?? '—'}</td>
                  <td>
                    <Badge bg={libro.ejemplaresDisponibles > 0 ? 'success' : 'danger'}>
                      {libro.ejemplaresDisponibles} / {libro.ejemplaresTotales}
                    </Badge>
                  </td>
                  {esAdmin && (
                    <td className="text-end text-nowrap">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        className="me-1"
                        onClick={() => abrirEditar(libro)}
                        aria-label={`Editar ${libro.titulo}`}
                      >
                        <i className="bi bi-pencil" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => setLibroEliminar(libro)}
                        aria-label={`Eliminar ${libro.titulo}`}
                      >
                        <i className="bi bi-trash" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      {resultado && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 mt-3">
          <small className="text-muted">
            {resultado.totalElementos} libro(s) — página {resultado.totalPaginas === 0 ? 0 : resultado.pagina + 1} de{' '}
            {resultado.totalPaginas}
          </small>
          <Paginacion
            pagina={resultado.pagina}
            totalPaginas={resultado.totalPaginas}
            onCambiar={(p) => actualizarParams({ page: p }, false)}
          />
        </div>
      )}

      {esAdmin && (
        <>
          <LibroFormModal
            show={formAbierto}
            libro={libroEditar}
            autores={autores}
            onCerrar={() => setFormAbierto(false)}
            onGuardado={alGuardar}
          />
          <ConfirmModal
            show={!!libroEliminar}
            titulo="Eliminar libro"
            mensaje={`¿Seguro que quieres eliminar "${libroEliminar?.titulo}"? Esta acción no se puede deshacer.`}
            textoConfirmar="Eliminar"
            cargando={eliminando}
            onConfirmar={eliminar}
            onCancelar={() => setLibroEliminar(null)}
          />
        </>
      )}
    </>
  )
}