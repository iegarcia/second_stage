import { Button, Modal } from "react-bootstrap";
import { deleteStoredUser } from "../services/db";
import { useState } from "react";
import Loading from "./Loading";
import AlertMessage from "./AlertMessage";
import { showMessage } from "../assets/js/functions";

const ModalDelete = (props) => {
  const [loading, setLoading] = useState(false);
  // const [message, setMessage] = useState(false);

  const handlerDelete = async () => {
    try {
      setLoading(true);
      await deleteStoredUser(props.user);
      setLoading(false);
      showMessage("El usuario se ha eliminado", "success");

      setTimeout(() => {
        props.onHide();
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.log(error);
      showMessage(error, "error");
    }
  };

  return (
    <>
      <Modal
        {...props}
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header>
          <Modal.Title id="contained-modal-title-vcenter">
            Eliminar usuario - {props.user.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <h4 className="text-center">
            ¿Estas seguro de que querés eliminar este usuario?
          </h4>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={props.onHide}>Close</Button>
          <Button variant="danger" onClick={handlerDelete}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
      <Loading show={loading} />
    </>
  );
};

export default ModalDelete;
