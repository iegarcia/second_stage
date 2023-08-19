import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import {
  Accordion,
  Button,
  Container,
  Form,
  FormLabel,
  Table,
} from "react-bootstrap";
import { businessCategories } from "../../assets/js/functions";
import AlertMessage from "../../components/AlertMessage";
import { sendMail } from "../../services/email";
import Loading from "../../components/Loading";
import { Link } from "react-router-dom";
import { getDbData } from "../../services/db";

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
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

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
      await sendMail(e.target);

      setLoading(false);
      setShow(true); //Mostrar cartel de exito
      e.target.reset(); //Limpiar inputs
      setPeople({}); //Limpiar estado del componente

      const people = await getDbData("people"); //Actualizar tabla usuarios
      setLoadedPeople(people);

      //Esperar 3 segundos y ocultar alerta de exito
      setTimeout(() => {
        setShow(false);
      }, 3000);
    } catch (error) {
      console.log(error);
      setLoading(false);
      setError(error.message); //En caso de error mostrar error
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
          hide={!show}
          color="info"
          message={
            "La persona se ha cargado correctamente y se le ha notificado su participación"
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
              placeholder="cosme-fulanito@gmail.com"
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
                  {/* Renderiza la primera mitad de categorías en la columna izquierda */}
                  {businessCategories.slice(0, 4).map((c, idx) => (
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
                  {/* Renderiza la segunda mitad de categorías en la columna derecha */}
                  {businessCategories.slice(5, 9).map((c, idx) => (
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
            <Link className="text-decoration-none text-light" to={"/platform"}>
              Volver al inicio
            </Link>
          </Button>
        </Form>

        <Loading show={loading} />
        <hr />
        <Accordion>
          <Accordion.Item eventKey="0">
            <Accordion.Header>Jueces / Auditores cargados</Accordion.Header>
            <Accordion.Body>
              <div className="table-responsive">
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Categoría Asignada</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadedPeople.map((l, idx) =>
                      l.role != 0 ? (
                        <tr key={idx}>
                          <td>{l.name}</td>
                          <td>{l.email}</td>
                          <td>{l.role == 1 ? "Juez" : "Auditor"}</td>

                          <td>
                            {l.role === 1 ? (
                              <ul>
                                {l.categories.map((c, i) => {
                                  return <li key={i}>{c}</li>;
                                })}
                              </ul>
                            ) : (
                              "n/a"
                            )}
                          </td>
                        </tr>
                      ) : null
                    )}
                  </tbody>
                </Table>
              </div>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
        <br />
      </Container>
    </div>
  );
};

export default RegistroJuecesAuditores;
