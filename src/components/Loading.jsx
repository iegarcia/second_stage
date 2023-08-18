import { Modal } from "react-bootstrap";
import Reloj from "../assets/img/reloj_arena.gif";

function Loading({ show }) {
  return (
    <Modal show={show}>
      <Modal.Body>
        <img src={Reloj} alt="loading" width={"100%"} />
      </Modal.Body>
    </Modal>
  );
}

export default Loading;
