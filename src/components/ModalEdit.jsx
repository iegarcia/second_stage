import { Button, Form, FormLabel, Modal } from "react-bootstrap";
import {
  AUDITOR_ROLE,
  businessCategories,
  showMessage,
} from "../assets/js/functions";
import { useEffect, useState } from "react";
import { sendMail } from "../services/email";
import Loading from "./Loading";
import { updateUser } from "../services/db";
import AlertMessage from "./AlertMessage";
import { recoverPass } from "../services/auth";

const ModalEdit = ({ show, handlerClose, userData }) => {
  const [person, setPerson] = useState(userData);
  const [emailCheck, setEmailCheck] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();

  const [userCategories, setUserCategories] = useState(userData.categories);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPerson({ ...person, [name]: value });
  };

  const handleEmailCheck = (e) => {
    const { checked } = e.target;
    setEmailCheck(checked);
  };

  const handleCheckboxChange = (category) => {
    if (userCategories.includes(category)) {
      setUserCategories(userCategories.filter((c) => c !== category));
    } else {
      setUserCategories([...userCategories, category]);
    }
  };

  useEffect(() => {
    setPerson({ ...person, ["categories"]: userCategories });
  }, [userCategories]);

  useEffect(() => {
    setPerson(userData);
  }, [userData]);

  // useEffect(() => {
  //   setLoading(true);
  //   setLoading(false);
  // }, [person]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError(null);
      setLoading(true);

      if (emailCheck) {
        const formData = new FormData(e.target);
        const pass = recoverPass(userData.password, userData.code);
        formData.append("password", pass);
        formData.append("name", userData.name);
        formData.append(
          "role",
          userData.role == AUDITOR_ROLE ? "Auditor" : "Juez"
        );

        setPerson({ ...person, ["firstLogin"]: true });
        await sendMail(formData);
        setEmailCheck(false);
      }

      await updateUser(person, userData);

      setLoading(false);
      showMessage("El usuario se ha modificado", "success");

      setTimeout(() => {
        handlerClose();
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.log(error);
      showMessage(error, "error");
    }
  };

  return (
    <>
      {error && <AlertMessage hide={false} color="danger" message={error} />}
      <Modal show={show} onHide={handlerClose}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header>
            <Modal.Title>Editar</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <FormLabel className="mb-3">
              Rol designado:{" "}
              <strong>
                {userData.role == AUDITOR_ROLE ? "Auditor" : "Juez"}
              </strong>
            </FormLabel>
            <br />
            <FormLabel className="mb-3">
              Nombre: <strong>{userData.name}</strong>
            </FormLabel>

            {/* <Form.Group controlId="formGroupName" className="mb-3">
              <FormLabel>Nombre</FormLabel>
              <Form.Control
                disabled
                type="text"
                name="name"
                // value={userData.name}
                placeholder={userData.name}
              />
            </Form.Group> */}
            <Form.Group className="mb-3" controlId="formGroupEmail">
              <FormLabel>Email</FormLabel>
              <Form.Control
                type="email"
                name="email"
                placeholder="cosme-fulanito@gmail.com"
                value={person.email}
                onChange={handleChange}
                required
              />
              <Form.Check
                type="checkbox"
                label={"Reenviar mail de notificación"}
                id="emailCheck"
                onChange={handleEmailCheck}
              />
            </Form.Group>

            {userData.role === AUDITOR_ROLE ? null : (
              <Form.Group className="mb-3" controlId="formGroupCategories">
                <FormLabel>
                  <strong>Categoría/s asignada/s</strong>
                </FormLabel>
                <hr />

                {businessCategories.map((bc, idx) => (
                  <Form.Check
                    key={idx}
                    type="checkbox"
                    label={bc}
                    id={`category-${bc}`}
                    checked={userCategories.includes(bc)}
                    onChange={() => handleCheckboxChange(bc)}
                  />
                ))}
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="info" onClick={handlerClose}>
              Close
            </Button>
            <Button variant="success" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      <Loading show={loading} />
    </>
  );
};

export default ModalEdit;
