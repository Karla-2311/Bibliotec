import { Badge } from 'react-bootstrap'

const COLORES = { ACTIVO: 'primary', VENCIDO: 'danger', DEVUELTO: 'secondary' }

export default function EstadoBadge({ estado }) {
  return <Badge bg={COLORES[estado] ?? 'dark'}>{estado}</Badge>
}