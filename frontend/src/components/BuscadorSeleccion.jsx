import { useEffect, useState } from 'react'
import { Form, ListGroup, Spinner } from 'react-bootstrap'

export default function BuscadorSeleccion({
  id,
  etiqueta,
  placeholder,
  buscar, // (texto) => Promise<array>
  titulo, // (item) => string
  subtitulo, // (item) => string (opcional)
  valor,
  onCambiar,
  error,
}) {
  const [texto, setTexto] = useState('')
  const [opciones, setOpciones] = useState([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)

  // Mientras está abierto, busca en el servidor 300 ms después de dejar de escribir
  useEffect(() => {
    if (!abierto) return
    let cancelado = false
    setCargando(true)
    const t = setTimeout(() => {
      buscar(texto.trim())
        .then((lista) => {
          if (!cancelado) setOpciones(lista)
        })
        .catch(() => {
          if (!cancelado) setOpciones([])
        })
        .finally(() => {
          if (!cancelado) setCargando(false)
        })
    }, 300)
    return () => {
      cancelado = true
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, abierto])

  const elegir = (item) => {
    onCambiar(item)
    setAbierto(false)
    setTexto('')
  }

  return (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label>{etiqueta}</Form.Label>

      {valor ? (
        <div className="d-flex justify-content-between align-items-center border rounded px-3 py-2 bg-light">
          <div>
            <div className="fw-semibold">{titulo(valor)}</div>
            {subtitulo && <div className="small text-muted">{subtitulo(valor)}</div>}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => onCambiar(null)}
            aria-label="Quitar selección"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
      ) : (
        <div
          className="position-relative"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false)
          }}
        >
          <Form.Control
            value={texto}
            placeholder={placeholder}
            autoComplete="off"
            onFocus={() => setAbierto(true)}
            onChange={(e) => {
              setTexto(e.target.value)
              setAbierto(true)
            }}
            isInvalid={!!error}
          />
          <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>

          {abierto && (
            <ListGroup className="position-absolute w-100 shadow" style={{ zIndex: 1060, maxHeight: 240, overflowY: 'auto' }}>
              {cargando && (
                <ListGroup.Item className="text-muted">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Buscando...
                </ListGroup.Item>
              )}
              {!cargando && opciones.length === 0 && (
                <ListGroup.Item className="text-muted">Sin resultados</ListGroup.Item>
              )}
              {!cargando &&
                opciones.map((item) => (
                  <ListGroup.Item action key={item.id} onClick={() => elegir(item)}>
                    <div className="fw-semibold">{titulo(item)}</div>
                    {subtitulo && <div className="small text-muted">{subtitulo(item)}</div>}
                  </ListGroup.Item>
                ))}
            </ListGroup>
          )}
        </div>
      )}
    </Form.Group>
  )
}