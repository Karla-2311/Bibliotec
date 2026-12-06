import { Button, Modal, Spinner } from 'react-bootstrap'

export default function ConfirmModal({
  show,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  variante = 'danger',
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal show={show} onHide={cargando ? () => {} : onCancelar} centered>
      <Modal.Header closeButton={!cargando}>
        <Modal.Title as="h5">{titulo}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{mensaje}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancelar} disabled={cargando}>
          Cancelar
        </Button>
        <Button variant={variante} onClick={onConfirmar} disabled={cargando}>
          {cargando && <Spinner animation="border" size="sm" className="me-2" />}
          {textoConfirmar}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}