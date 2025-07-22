import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import { Button, Container, Form, FormLabel } from "react-bootstrap";
import { businessCategories, showMessage } from "../../assets/js/functions";
import AlertMessage from "../../components/AlertMessage";
import { sendMail } from "../../services/email";
import Loading from "../../components/Loading";
import { Link } from "react-router-dom";
import { getDbData } from "../../services/db";
import LoadedPeople from "../../components/LoadedPeople";

const RegistroJuecesAuditores = () => {
  const [person, setPeople] = useState({
    name: "",
    email: "",
    password: "",
    rol: "",
    categories: [],
  });
  const [loadedPeople, setLoadedPeople] = useState([]);

  const { signup } = useAuth();
  const [error, setError] = useState();
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [message, setMessage] = useState(false);
  const [loading, setLoading] = useState(false);

  const mitad = Math.ceil(businessCategories.length / 2);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPeople({ ...person, [name]: value });
  };

  document.title = "Alta de jueces / auditores";

  const handleSelectChange = (e) => {
    setSelectedOption(e.target.value);
    setPeople({ ...person, rol: e.target.value });
  };

  const handleCheckboxChange = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
    setPeople({ ...person, ["categories"]: selectedCategories });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      setLoading(true); //Mostrar spinner de carga

      // Al enviar el formulario, se crea el usuario, se guarda la persona en la BD y se le envia un mail.
      await signup(person);

      setLoading(false);
      setMessage(true); //Mostrar cartel de exito

      // const people = await getDbData("people"); //Actualizar tabla usuarios
      // setLoadedPeople(people);

      //Esperar 3 segundos y ocultar alerta de exito
      setTimeout(() => {
        setMessage(false);
      }, 3000);

      try {
        const newJudge = {
          name: e.target[1].value,
          email: e.target[2].value,
          password: e.target[3].value,
          role: e.target[0].value,
        };

        await sendMail(newJudge);

        showMessage("El usuario fue notificado");
      } catch (error) {
        console.log(error);
        setError("Ocurrió un error al notificar al usuario");
      }

      setTimeout(() => {
        window.location.reload(); //Limpiar inputs
      }, 3000);
    } catch (error) {
      console.log(error);
      setLoading(false);
      setError(
        error.message === "Network Error"
          ? "Ocurrio un error, por favor intente mas tarde"
          : error.message
      ); //En caso de error mostrar error
    }
  };

  useEffect(() => {
    setPeople({ ...person, categories: selectedCategories });
  }, [selectedCategories]);

  useEffect(() => {
    async function run() {
      try {
        const people = await getDbData("people");
        setLoadedPeople(people);
      } catch (error) {
        console.log(error.message);
      }
    }
    run();
  }, []);

  return (
    <div>
      <Container>
        <h2>Registro Jueces/Auditores</h2>
        <br />
        {error && <AlertMessage hide={false} color="danger" message={error} />}

        <AlertMessage
          hide={!message}
          color="info"
          message={
            "La persona se ha cargado correctamente, en breve se le notificara su participación"
          }
        />

        <Form className="" onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="formGroupRol">
            <FormLabel>Que rol cumple esta persona?</FormLabel>
            <Form.Select
              aria-label="Rol"
              onChange={handleSelectChange}
              defaultValue=""
              name="role"
              required
            >
              <option disabled value="">
                Seleccione
              </option>
              <option value="juez">Juez</option>
              <option value="auditor">Auditor</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3" controlId="formGroupName">
            <Form.Control
              type="text"
              name="name"
              placeholder="Cosme Fulanito"
              onChange={handleChange}
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="formGroupEmail">
            <Form.Control
              type="email"
              name="email"
              placeholder="mail@dominio.com"
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="formGroupPassword">
            <Form.Control
              type="password"
              name="password"
              placeholder="******"
              onChange={handleChange}
              required
            />
          </Form.Group>
          <br />
          {selectedOption === "auditor" ? null : (
            <Form.Group className="mb-3" controlId="formGroupCategories">
              <FormLabel>Asignar categoría</FormLabel>
              <hr />
              <div className="d-flex justify-content-around">
                <div>
                  {businessCategories.slice(0, mitad).map((c, idx) => (
                    <Form.Check
                      key={idx}
                      type="checkbox"
                      label={c}
                      id={c}
                      onChange={() => handleCheckboxChange(c)}
                    />
                  ))}
                </div>
                <div>
                  {businessCategories.slice(mitad).map((c, idx) => (
                    <Form.Check
                      key={idx}
                      type="checkbox"
                      label={c}
                      id={c}
                      onChange={() => handleCheckboxChange(c)}
                    />
                  ))}
                </div>
              </div>
              <hr />
            </Form.Group>
          )}
          <br />
          <Button variant="info" type="submit">
            Cargar
          </Button>
          <br />
          <br />
          <Button variant="primary">
            <Link className="text-decoration-none text-light" to={"/panel"}>
              Volver atrás
            </Link>
          </Button>
        </Form>

        <Loading show={loading} />
        <hr />
        <LoadedPeople people={loadedPeople} />
      </Container>
    </div>
  );
};

export default RegistroJuecesAuditores;
