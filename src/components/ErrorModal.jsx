import { Modal } from "react-bootstrap";

function ErrorModal({ show }) {
  return (
    <Modal show={show} backdrop="static" keyboard={false}>
      <Modal.Header>
        <Modal.Title>Disculpe las molestias!</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Momentáneamente este formulario se encuentra deshabilitado 😢
      </Modal.Body>
    </Modal>
  );
}

export default ErrorModal;
