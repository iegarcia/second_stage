import { Button, Modal } from "react-bootstrap";
import { deleteStoredUser } from "../services/db";
import { useState } from "react";
import Loading from "./Loading";
import AlertMessage from "./AlertMessage";

const ModalDelete = (props) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(false);

  const handlerDelete = async () => {
    try {
      setLoading(true);
      await deleteStoredUser(props.user);
      setLoading(false);
      setMessage(true);

      setTimeout(() => {
        setMessage(false);
        props.onHide();
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.log(error);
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
        <AlertMessage
          hide={!message}
          color="info"
          message={"El usuario se ha eliminado"}
        />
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
