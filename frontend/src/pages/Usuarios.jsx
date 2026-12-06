import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Col, Form, Row, Spinner, Table } from 'react-bootstrap'
import api, { mensajeDeError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import useParamsUrl from '../hooks/useParamsUrl'
import Avatar from '../components/Avatar'
import ConfirmModal from '../components/ConfirmModal'
import Paginacion from '../components/Paginacion'
import UsuarioFormModal from '../components/UsuarioFormModal'

const TAMANIO = 10
const COLOR_ROL = { ADMIN: 'dark', BIBLIOTECARIO: 'info', LECTOR: 'secondary' }

export default function Usuarios() {
  const { usuario: yo, actualizarUsuario } = useAuth()
  const { params, actualizar, limpiar } = useParamsUrl()
  const busqueda = params.get('busqueda') ?? ''
  const rol = params.get('rol') ?? ''
  const activo = params.get('activo') ?? ''
  const pagina = Number(params.get('page') ?? 0)

  const [texto, setTexto] = useState(busqueda)
  const [resultado, setResultado] = useState(null)
  const [roles, setRoles] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState(null)
  const [recarga, setRecarga] = useState(0)

  const [formAbierto, setFormAbierto] = useState(false)
  const [usuarioEditar, setUsuarioEditar] = useState(null)
  const [usuarioEstado, setUsuarioEstado] = useState(null)
  const [usuarioEliminar, setUsuarioEliminar] = useState(null)
  const [procesando, setProcesando] = useState(false)

  const esYo = (u) => u?.email === yo.email

  // Búsqueda con espera de 400 ms
  useEffect(() => {
    if (texto === busqueda) return
    const t = setTimeout(() => actualizar({ busqueda: texto.trim() }), 400)
    return () => clearTimeout(t)
  }, [texto, busqueda, actualizar])

  useEffect(() => {
    api.get('/usuarios/roles').then(({ data }) => setRoles(data)).catch(() => {})
  }, [])

  // Pide al servidor solo la página actual con los filtros
  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError('')

    const query = { page: pagina, size: TAMANIO }
    if (busqueda) query.busqueda = busqueda
    if (rol) query.rol = rol
    if (activo) query.activo = activo

    api
      .get('/usuarios', { params: query })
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
  }, [busqueda, rol, activo, pagina, recarga])

  const abrirNuevo = () => {
    setUsuarioEditar(null)
    setFormAbierto(true)
  }

  const abrirEditar = (u) => {
    setUsuarioEditar(u)
    setFormAbierto(true)
  }

  const alGuardar = (mensaje, guardado) => {
    // Si el admin editó su propia cuenta, el navbar debe reflejar el nombre nuevo
    if (usuarioEditar && esYo(usuarioEditar)) actualizarUsuario({ nombre: guardado.nombre })
    setFormAbierto(false)
    setAviso({ tipo: 'success', texto: mensaje })
    setRecarga((n) => n + 1)
  }

  const cambiarEstado = async () => {
    setProcesando(true)
    try {
      await api.patch(`/usuarios/${usuarioEstado.id}/estado`, { activo: !usuarioEstado.activo })
      setAviso({
        tipo: 'success',
        texto: usuarioEstado.activo ? 'Usuario desactivado' : 'Usuario activado',
      })
      setRecarga((n) => n + 1)
    } catch (e) {
      setAviso({ tipo: 'danger', texto: mensajeDeError(e) })
    } finally {
      setProcesando(false)
      setUsuarioEstado(null)
    }
  }

  const eliminar = async () => {
    setProcesando(true)
    try {
      await api.delete(`/usuarios/${usuarioEliminar.id}`)
      setAviso({ tipo: 'success', texto: 'Usuario eliminado correctamente' })
      if (resultado.contenido.length === 1 && pagina > 0) {
        actualizar({ page: pagina - 1 }, false)
      }
      setRecarga((n) => n + 1)
    } catch (e) {
      // Por ejemplo: tiene préstamos registrados
      setAviso({ tipo: 'danger', texto: mensajeDeError(e) })
    } finally {
      setProcesando(false)
      setUsuarioEliminar(null)
    }
  }

  const limpiarTodo = () => {
    setTexto('')
    limpiar()
  }

  const hayFiltros = busqueda || rol || activo

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 text-biblio mb-0">Usuarios</h1>
        <Button className="btn-biblio" onClick={abrirNuevo}>
          <i className="bi bi-person-plus me-1" />
          Nuevo usuario
        </Button>
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} dismissible onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <Row className="g-2 mb-3">
        <Col md={5}>
          <Form.Control
            type="search"
            placeholder="Buscar por nombre o correo..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label="Buscar"
          />
        </Col>
        <Col sm={6} md={3}>
          <Form.Select value={rol} onChange={(e) => actualizar({ rol: e.target.value })} aria-label="Rol">
            <option value="">Todos los roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col sm={6} md={2}>
          <Form.Select value={activo} onChange={(e) => actualizar({ activo: e.target.value })} aria-label="Estado">
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Button variant="outline-secondary" className="w-100" onClick={limpiarTodo} disabled={!hayFiltros}>
            Limpiar
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="table-responsive bg-white rounded shadow-sm">
        <Table hover className="mb-0 align-middle">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th>Estado</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={5} className="text-center py-5">
                  <Spinner animation="border" role="status" />
                  <div className="text-muted mt-2">Cargando usuarios...</div>
                </td>
              </tr>
            )}

            {!cargando && resultado?.contenido.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-5">
                  No se encontraron usuarios con esos filtros.
                </td>
              </tr>
            )}

            {!cargando &&
              resultado?.contenido.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <Avatar nombre={u.nombre} size={36} />
                      <div>
                        <div className="fw-semibold">
                          {u.nombre} {esYo(u) && <Badge bg="warning" text="dark">Tú</Badge>}
                        </div>
                        <div className="small text-muted">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{u.telefono ?? '—'}</td>
                  <td>
                    <Badge bg={COLOR_ROL[u.rol] ?? 'secondary'}>{u.rol}</Badge>
                  </td>
                  <td>
                    <Badge bg={u.activo ? 'success' : 'secondary'}>{u.activo ? 'Activo' : 'Inactivo'}</Badge>
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-1"
                      onClick={() => abrirEditar(u)}
                      aria-label={`Editar ${u.nombre}`}
                    >
                      <i className="bi bi-pencil" />
                    </Button>
                    <Button
                      size="sm"
                      variant={u.activo ? 'outline-warning' : 'outline-success'}
                      className="me-1"
                      disabled={esYo(u)}
                      onClick={() => setUsuarioEstado(u)}
                      aria-label={u.activo ? `Desactivar ${u.nombre}` : `Activar ${u.nombre}`}
                      title={u.activo ? 'Desactivar' : 'Activar'}
                    >
                      <i className={`bi ${u.activo ? 'bi-person-slash' : 'bi-person-check'}`} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      disabled={esYo(u)}
                      onClick={() => setUsuarioEliminar(u)}
                      aria-label={`Eliminar ${u.nombre}`}
                    >
                      <i className="bi bi-trash" />
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>

      {resultado && (
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 mt-3">
          <small className="text-muted">
            {resultado.totalElementos} usuario(s) — página {resultado.totalPaginas === 0 ? 0 : resultado.pagina + 1} de{' '}
            {resultado.totalPaginas}
          </small>
          <Paginacion
            pagina={resultado.pagina}
            totalPaginas={resultado.totalPaginas}
            onCambiar={(p) => actualizar({ page: p }, false)}
          />
        </div>
      )}

      <UsuarioFormModal
        show={formAbierto}
        usuario={usuarioEditar}
        roles={roles}
        esUnoMismo={esYo(usuarioEditar)}
        onCerrar={() => setFormAbierto(false)}
        onGuardado={alGuardar}
      />

      <ConfirmModal
        show={!!usuarioEstado}
        titulo={usuarioEstado?.activo ? 'Desactivar usuario' : 'Activar usuario'}
        mensaje={
          usuarioEstado?.activo
            ? `¿Desactivar a ${usuarioEstado?.nombre}? Ya no podrá iniciar sesión.`
            : `¿Activar a ${usuarioEstado?.nombre}? Podrá iniciar sesión de nuevo.`
        }
        textoConfirmar={usuarioEstado?.activo ? 'Desactivar' : 'Activar'}
        variante={usuarioEstado?.activo ? 'warning' : 'success'}
        cargando={procesando}
        onConfirmar={cambiarEstado}
        onCancelar={() => setUsuarioEstado(null)}
      />

      <ConfirmModal
        show={!!usuarioEliminar}
        titulo="Eliminar usuario"
        mensaje={`¿Seguro que quieres eliminar a ${usuarioEliminar?.nombre}? Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        cargando={procesando}
        onConfirmar={eliminar}
        onCancelar={() => setUsuarioEliminar(null)}
      />
    </>
  )
}