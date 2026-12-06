import { Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MENU } from '../config/menu'

export default function Home() {
  const { usuario } = useAuth()
  const accesos = MENU.filter((i) => i.ruta !== '/' && i.roles.includes(usuario.rol))

  return (
    <>
      <h1 className="h3 text-biblio mb-1">Hola, {usuario.nombre}</h1>
      <p className="text-muted mb-4">Bienvenido a BiblioTec. Tu rol es {usuario.rol}.</p>

      <Row className="g-3">
        {accesos.map((item) => (
          <Col key={item.ruta} xs={12} sm={6} lg={4}>
            <Card as={Link} to={item.ruta} className="text-decoration-none h-100 shadow-sm">
              <Card.Body className="d-flex align-items-center gap-3">
                <i className={`bi ${item.icono} fs-2 text-biblio`} />
                <span className="fw-semibold text-dark">{item.texto}</span>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  )
}