import { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { deleteDbData } from "../services/db";
import Loading from "./Loading";
import { showMessage } from "../assets/js/functions";

const DeleteButton = () => {
  const [show, setShow] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleDelete = () => {
    setShowSpinner(true);
    handleClose();
    deleteDbData();
    setTimeout(() => {
      setShowSpinner(false);
      showMessage("La base de datos ha sido borrada", "success");
    }, 10000);
  };

  return (
    <>
      <Button variant="danger" onClick={handleShow}>
        Eliminar registros
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar registros</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <strong>
            Se recomienda que antes de llevar a cabo esta acción se realice un
            resguardo de la misma.
          </strong>
          <hr />
          Esta acción llevara a cabo la eliminación de los siguientes registros:
          <ul>
            <li>Datos de los formularios de evaluación </li>
            <li>
              Datos de los reportes (Integral, Innovación en Reporte de
              Sostenibilidad y Sostenibilidad)
            </li>
            <li>Puntajes obtenidos</li>
          </ul>
          <strong>¿Esta seguro que desea continuar?</strong>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cerrar
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
      <Loading show={showSpinner} />
    </>
  );
};

export default DeleteButton;
