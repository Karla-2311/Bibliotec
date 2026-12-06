import { useEffect, useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import api, { mensajeDeError } from '../api/axios'
import useParamsUrl from '../hooks/useParamsUrl'
import Paginacion from '../components/Paginacion'
import TablaPrestamos from '../components/TablaPrestamos'

const TAMANIO = 10

export default function MisPrestamos() {
  const { params, actualizar } = useParamsUrl()
  const estado = params.get('estado') ?? ''
  const pagina = Number(params.get('page') ?? 0)

  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError('')

    const query = { page: pagina, size: TAMANIO }
    if (estado) query.estado = estado

    api
      .get('/prestamos/mis', { params: query })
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
  }, [estado, pagina])

  return (
    <>
      <h1 className="h3 text-biblio mb-3">Mis préstamos</h1>

      <Row className="mb-3">
        <Col sm={6} md={4} lg={3}>
          <Form.Select value={estado} onChange={(e) => actualizar({ estado: e.target.value })} aria-label="Estado">
            <option value="">Todos los estados</option>
            <option value="ACTIVO">Activo</option>
            <option value="VENCIDO">Vencido</option>
            <option value="DEVUELTO">Devuelto</option>
          </Form.Select>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <TablaPrestamos prestamos={resultado?.contenido} cargando={cargando} />

      {resultado && (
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
    </>
  )
}