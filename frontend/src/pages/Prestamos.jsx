import { useEffect, useState } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import api, { mensajeDeError } from '../api/axios'
import useParamsUrl from '../hooks/useParamsUrl'
import ConfirmModal from '../components/ConfirmModal'
import Paginacion from '../components/Paginacion'
import TablaPrestamos from '../components/TablaPrestamos'
import PrestamoFormModal from '../components/PrestamoFormModal'

const TAMANIO = 10

export default function Prestamos() {
  const { params, actualizar, limpiar } = useParamsUrl()
  const busqueda = params.get('busqueda') ?? ''
  const estado = params.get('estado') ?? ''
  const desde = params.get('desde') ?? ''
  const hasta = params.get('hasta') ?? ''
  const pagina = Number(params.get('page') ?? 0)

  const [texto, setTexto] = useState(busqueda)
  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState(null)
  const [recarga, setRecarga] = useState(0)

  const [formAbierto, setFormAbierto] = useState(false)
  const [prestamoDevolver, setPrestamoDevolver] = useState(null)
  const [devolviendo, setDevolviendo] = useState(false)

  // Validación de fechas en el cliente (el servidor también valida)
  const rangoInvalido = !!desde && !!hasta && desde > hasta

  // Búsqueda con espera de 400 ms
  useEffect(() => {
    if (texto === busqueda) return
    const t = setTimeout(() => actualizar({ busqueda: texto.trim() }), 400)
    return () => clearTimeout(t)
  }, [texto, busqueda, actualizar])

  // Pide al servidor solo la página actual con los filtros
  useEffect(() => {
    if (rangoInvalido) {
      setCargando(false)
      return
    }
    let cancelado = false
    setCargando(true)
    setError('')

    const query = { page: pagina, size: TAMANIO }
    if (busqueda) query.busqueda = busqueda
    if (estado) query.estado = estado
    if (desde) query.desde = desde
    if (hasta) query.hasta = hasta

    api
      .get('/prestamos', { params: query })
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
  }, [busqueda, estado, desde, hasta, pagina, rangoInvalido, recarga])

  const alRegistrar = (mensaje) => {
    setFormAbierto(false)
    setAviso({ tipo: 'success', texto: mensaje })
    setRecarga((n) => n + 1)
  }

  const devolver = async () => {
    setDevolviendo(true)
    try {
      await api.put(`/prestamos/${prestamoDevolver.id}/devolucion`)
      setAviso({ tipo: 'success', texto: 'Devolución registrada correctamente' })
      setRecarga((n) => n + 1)
    } catch (e) {
      setAviso({ tipo: 'danger', texto: mensajeDeError(e) })
    } finally {
      setDevolviendo(false)
      setPrestamoDevolver(null)
    }
  }

  const limpiarTodo = () => {
    setTexto('')
    limpiar()
  }

  const hayFiltros = busqueda || estado || desde || hasta

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 text-biblio mb-0">Préstamos</h1>
        <Button className="btn-biblio" onClick={() => setFormAbierto(true)}>
          <i className="bi bi-plus-lg me-1" />
          Registrar préstamo
        </Button>
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} dismissible onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <Row className="g-2 mb-3">
        <Col md={4}>
          <Form.Control
            type="search"
            placeholder="Buscar por lector o libro..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label="Buscar"
          />
        </Col>
        <Col sm={6} md={2}>
          <Form.Select
            value={estado}
            onChange={(e) => actualizar({ estado: e.target.value })}
            aria-label="Estado"
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVO">Activo</option>
            <option value="VENCIDO">Vencido</option>
            <option value="DEVUELTO">Devuelto</option>
          </Form.Select>
        </Col>
        <Col sm={6} md={2}>
          <Form.Control
            type="date"
            value={desde}
            onChange={(e) => actualizar({ desde: e.target.value })}
            aria-label="Desde"
            title="Desde"
          />
        </Col>
        <Col sm={6} md={2}>
          <Form.Control
            type="date"
            value={hasta}
            onChange={(e) => actualizar({ hasta: e.target.value })}
            isInvalid={rangoInvalido}
            aria-label="Hasta"
            title="Hasta"
          />
          <Form.Control.Feedback type="invalid">La fecha final es anterior a la inicial</Form.Control.Feedback>
        </Col>
        <Col sm={6} md={2}>
          <Button variant="outline-secondary" className="w-100" onClick={limpiarTodo} disabled={!hayFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <TablaPrestamos
        prestamos={rangoInvalido ? [] : resultado?.contenido}
        cargando={cargando}
        mostrarUsuario
        onDevolver={setPrestamoDevolver}
      />

      {resultado && !rangoInvalido && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 mt-3">
          <small className="text-muted">
            {resultado.totalElementos} préstamo(s) — página {resultado.totalPaginas === 0 ? 0 : resultado.pagina + 1} de{' '}
            {resultado.totalPaginas}
          </small>
          <Paginacion
            pagina={resultado.pagina}
            totalPaginas={resultado.totalPaginas}
            onCambiar={(p) => actualizar({ page: p }, false)}
          />
        </div>
      )}

      <PrestamoFormModal show={formAbierto} onCerrar={() => setFormAbierto(false)} onGuardado={alRegistrar} />

      <ConfirmModal
        show={!!prestamoDevolver}
        titulo="Registrar devolución"
        mensaje={`¿Confirmas que "${prestamoDevolver?.libroTitulo}" fue devuelto por ${prestamoDevolver?.usuarioNombre}?`}
        textoConfirmar="Registrar devolución"
        variante="success"
        cargando={devolviendo}
        onConfirmar={devolver}
        onCancelar={() => setPrestamoDevolver(null)}
      />
    </>
  )
}