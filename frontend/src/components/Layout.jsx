import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Dropdown, Offcanvas } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { MENU } from '../config/menu'
import Avatar from './Avatar'
import ConfirmModal from './ConfirmModal'

function Menu({ rol, alNavegar }) {
  return (
    <nav className="py-2">
      {MENU.filter((item) => item.roles.includes(rol)).map((item) => (
        <NavLink
          key={item.ruta}
          to={item.ruta}
          end={item.ruta === '/'}
          onClick={alNavegar}
          className={({ isActive }) => `menu-link${isActive ? ' active' : ''}`}
        >
          <i className={`bi ${item.icono}`} />
          {item.texto}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Layout() {
  const { usuario, logout } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [confirmarSalida, setConfirmarSalida] = useState(false)

  const salir = () => {
    setConfirmarSalida(false)
    logout()
  }

  return (
    <>
      {/* Barra superior */}
      <header className="topbar bg-biblio text-white d-flex align-items-center px-3">
        <button
          type="button"
          className="btn btn-link text-white d-lg-none p-0 me-3 fs-3 lh-1"
          onClick={() => setMenuAbierto(true)}
          aria-label="Abrir menú"
        >
          <i className="bi bi-list" />
        </button>

        <Link to="/" className="text-white text-decoration-none fw-bold fs-5">
          <i className="bi bi-book-half text-dorado me-2" />
          BiblioTec
        </Link>

        <div className="ms-auto">
          <Dropdown align="end">
            <Dropdown.Toggle
              variant="link"
              id="menu-usuario"
              className="text-white text-decoration-none d-flex align-items-center gap-2 p-0"
            >
              <div className="text-end d-none d-md-block lh-sm">
                <div className="fw-semibold small">{usuario.nombre}</div>
                <div className="small opacity-75">{usuario.email}</div>
              </div>
              <Avatar nombre={usuario.nombre} />
            </Dropdown.Toggle>

            <Dropdown.Menu>
              <Dropdown.Header>
                <div className="fw-semibold text-dark">{usuario.nombre}</div>
                <div className="small">{usuario.email}</div>
                <div className="small text-muted">{usuario.rol}</div>
              </Dropdown.Header>
              <Dropdown.Divider />
              <Dropdown.Item as={Link} to="/perfil">
                <i className="bi bi-person-circle me-2" />
                Mi perfil
              </Dropdown.Item>
              <Dropdown.Item onClick={() => setConfirmarSalida(true)}>
                <i className="bi bi-box-arrow-right me-2" />
                Cerrar sesión
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </header>

      {/* Sidebar fijo (pantallas grandes) */}
      <aside className="sidebar-fija">
        <Menu rol={usuario.rol} />
      </aside>

      {/* Sidebar tipo cajón (móvil) */}
      <Offcanvas
        show={menuAbierto}
        onHide={() => setMenuAbierto(false)}
        placement="start"
        className="d-lg-none"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title className="text-biblio fw-bold">BiblioTec</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <Menu rol={usuario.rol} alNavegar={() => setMenuAbierto(false)} />
        </Offcanvas.Body>
      </Offcanvas>

      {/* Contenido de cada página */}
      <main className="contenido">
        <Outlet />
      </main>

      <ConfirmModal
        show={confirmarSalida}
        titulo="Cerrar sesión"
        mensaje="¿Seguro que quieres cerrar tu sesión?"
        textoConfirmar="Cerrar sesión"
        onConfirmar={salir}
        onCancelar={() => setConfirmarSalida(false)}
      />
    </>
  )
}