import { Button, Spinner, Table } from 'react-bootstrap'
import { formatearFecha } from '../utils/formato'
import EstadoBadge from './EstadoBadge'

export default function TablaPrestamos({ prestamos, cargando, mostrarUsuario = false, onDevolver }) {
  const columnas = 6 + (mostrarUsuario ? 1 : 0) + (onDevolver ? 1 : 0)

  return (
    <div className="table-responsive bg-white rounded shadow-sm">
      <Table hover className="mb-0 align-middle">
        <thead>
          <tr>
            <th>Libro</th>
            {mostrarUsuario && <th>Lector</th>}
            <th>Préstamo</th>
            <th>Fecha límite</th>
            <th>Devolución</th>
            <th>Estado</th>
            {onDevolver && <th className="text-end">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr>
              <td colSpan={columnas} className="text-center py-5">
                <Spinner animation="border" role="status" />
                <div className="text-muted mt-2">Cargando préstamos...</div>
              </td>
            </tr>
          )}

          {!cargando && prestamos?.length === 0 && (
            <tr>
              <td colSpan={columnas} className="text-center text-muted py-5">
                No se encontraron préstamos.
              </td>
            </tr>
          )}

          {!cargando &&
            prestamos?.map((p) => (
              <tr key={p.id}>
                <td className="fw-semibold">{p.libroTitulo}</td>
                {mostrarUsuario && <td>{p.usuarioNombre}</td>}
                <td>{formatearFecha(p.fechaPrestamo)}</td>
                <td>{formatearFecha(p.fechaLimite)}</td>
                <td>{formatearFecha(p.fechaDevolucion)}</td>
                <td>
                  <EstadoBadge estado={p.estado} />
                </td>
                {onDevolver && (
                  <td className="text-end text-nowrap">
                    {p.estado !== 'DEVUELTO' && (
                      <Button size="sm" variant="outline-success" onClick={() => onDevolver(p)}>
                        <i className="bi bi-box-arrow-in-down me-1" />
                        Devolver
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            ))}
        </tbody>
      </Table>
    </div>
  )
}