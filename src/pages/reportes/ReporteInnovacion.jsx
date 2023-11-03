import { useEffect, useState } from "react";
import { Form, Button } from "react-bootstrap";
import Logo from "../../assets/img/logo.png";
import {
  JUDGE_ROLE,
  TIMEOUT,
  clearText,
  isClosed,
  showMessage,
  validateMentionScore,
} from "../../assets/js/functions";
import {
  getAttendeeData,
  getUser,
  saveScore,
  storeData,
} from "../../services/db";

import { Link, useNavigate, useParams } from "react-router-dom";
import Loading from "../../components/Loading";
import { useData } from "../../context/DataContext";
import ErrorModal from "../../components/ErrorModal";
import AlertMessage from "../../components/AlertMessage";

const user = JSON.parse(localStorage.getItem("userData"));

const ReporteInnovacion = () => {
  document.title = "Innovación en Reporte de Sostenibilidad";

  const { innovacion } = useData();
  const { id } = useParams();
  const navigate = useNavigate();

  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const [datos, setDatos] = useState({
    personaEmpresaOrganizacion: "",
    nombreAnioReporte: "",
    categoria:
      "Innovación en Reporte de Sostenibilidad - Aplica a organizaciones que reporten desde hace más de 3 años",
    juez: "",
    innovacionLograda: "",
    tipoInnovacion: "",
    puntajeTotal: "",
    comentarios: "",
    parcial: true,
    state: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name == "puntaje") {
      if (!validateMentionScore(value) && value != "") {
        showMessage("Utilice escala del 1 al 10", "error");
        return;
      } else {
        setDatos({ ...datos, [name]: value });
      }
    }
    setDatos({ ...datos, [name]: value });
  };

  useEffect(() => {
    async function run() {
      try {
        setLoading(true);
        if (datos.personaEmpresaOrganizacion != "") {
          let currentData = await getAttendeeData(
            "innovacion",
            `${datos.nombreAnioReporte} - ${datos.juez}`
          );

          if (currentData && currentData.juez === user.name) {
            setDatos(currentData);
          }
        }
        setLoading(false);
      } catch (error) {
        console.log(error);
      }
    }

    run();
  }, [datos.personaEmpresaOrganizacion]);

  useEffect(() => {
    const currentUser = getUser();
    const userName = JSON.parse(localStorage.getItem("userData")).name;

    if (innovacion === null || innovacion == undefined) {
      datos["parcial"] = false;
      setLoading(false);
      setShow(true);
      return;
    }

    if (innovacion.length > 0) {
      setLoading(true);
      const formData = innovacion.find((d) => d.entry_id === id);

      if (formData) {
        const formFields = JSON.parse(formData.fields);

        const header = {
          name: formFields[1].value,
          business: formFields[2].value,
          report: formFields[4].value.replace(/\//g, "-"),
          innovation: formFields[7].value,
          innovationType: formFields[5].value,
        };
        setHeaderData(header);
        setDatos({
          ...datos,
          juez: currentUser === null ? userName : currentUser.displayName,
          personaEmpresaOrganizacion: `${header.name} - ${header.business}`,
          nombreAnioReporte: header.report,
          innovacionLograda: header.innovation,
          tipoInnovacion: header.innovationType,
        });
        setLoading(false);
      }
    }
  }, [innovacion, id]);

  const handlerPartialSave = async () => {
    datos["parcial"] = true;

    try {
      setLoading(true);
      await storeData(
        "innovacion",
        datos,
        `${datos.nombreAnioReporte} - ${datos.juez}`
      );
      datos["puntajeTotal"] = "pending";
      await saveScore(datos);
      setLoading(false);
      showMessage("Los datos se cargaron correctamente!", "success");

      setTimeout(() => {
        navigate("/platform");
      }, TIMEOUT);
    } catch (error) {
      console.log(error);
      showMessage("Ocurrio un error!", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    datos["parcial"] = false;
    datos["state"] = "closed";

    try {
      setLoading(true);
      await storeData(
        "innovacion",
        datos,
        `${datos.nombreAnioReporte} - ${datos.juez}`
      );
      await saveScore(datos);

      setLoading(false);
      showMessage("Los datos se cargaron correctamente!", "success");

      setTimeout(() => {
        navigate("/platform");
      }, TIMEOUT);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <img src={Logo} alt="logo" width="100%" />

      <AlertMessage
        color="info"
        hide={!isClosed(user.role, datos.parcial)}
        message="Este formulario se encuentra cerrado, por lo tanto no se admiten
        modificaciones"
      />

      <Form onSubmit={handleSubmit}>
        <h6 className="text-cian text-semibold">
          INNOVACIÓN EN REPORTE DE SOSTENIBILIDAD
        </h6>
        <p>
          <em>Aplica a organizaciones que reporten desde hace más de 3 años</em>
        </p>
        <br />
        <table className="table">
          <tbody>
            {user.role != JUDGE_ROLE ? (
              <tr>
                <td>
                  <Form.Label>Juez/a</Form.Label>
                </td>
                <td>{datos.juez}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
        <h4 className="mt-4">DATOS PARTICIPANTE</h4>
        <table className="table">
          <tbody>
            <tr>
              <td>
                <Form.Label style={{ fontSize: "0.8em" }}>
                  Nombre Empresa l Organización
                </Form.Label>
              </td>
              <td style={{ fontSize: "0.8em" }}>
                {headerData
                  ? `${headerData.name} - ${headerData.business}`
                  : "Cargando..."}
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label style={{ fontSize: "0.8em" }}>
                  Nombre / Año reporte
                </Form.Label>
              </td>
              <td style={{ fontSize: "0.8em" }}>
                {" "}
                {headerData ? headerData.report : "Cargando..."}
              </td>
            </tr>
          </tbody>
        </table>
        <h4 className="mt-5 text-semibold">CRITERIOS DE EVALUACIÓN</h4>
        <br />
        <Form.Group className="mb-3">
          <Form.Label>
            Innovación lograda por la empresa en el armado del último reporte de
            sostenibilidad:
          </Form.Label>
          <p>
            <strong>
              {headerData
                ? headerData.innovation
                  ? headerData.innovation
                  : "No hay datos "
                : "Cargando..."}
            </strong>
          </p>
          {/* <Form.Control
            disabled={isClosed(user.role, datos.parcial)}
            className="light-emphasis"
            as="textarea"
            name="innovacionLograda"
            value={datos.innovacionLograda}
            onChange={handleChange}
          /> */}
        </Form.Group>
        <Form.Group className="mb-3 mt-4">
          <Form.Label>
            Tipo de Innovación:{" "}
            <strong>
              {headerData ? headerData.innovationType : "Cargando..."}
            </strong>{" "}
          </Form.Label>

          {/* <Form.Control
            disabled={isClosed(user.role, datos.parcial)}
            as="select"
            name="tipoInnovacion"
            value={datos.tipoInnovacion}
            onChange={handleChange}
          >
            <option value="">Seleccione</option>
            <option value="Narrativa">Narrativa</option>
            <option value="Diálogo con grupos de interés">
              Diálogo con grupos de interés
            </option>
            <option value="Alcance de la Comunicación">
              Alcance de la Comunicación
            </option>
            <option value="Calidad de información">
              Calidad de información
            </option>
            <option value="Adopción de nuevos estándares">
              Adopción de nuevos estándares
            </option>
            <option value="Otra">Otra</option>
          </Form.Control> */}
        </Form.Group>
        <table>
          <tbody>
            <tr>
              <td>
                <Form.Label>
                  <strong>Puntaje</strong> (de 1 a 10):
                </Form.Label>
              </td>
              <td></td>
              <td>
                <Form.Control
                  disabled={isClosed(user.role, datos.parcial)}
                  className="emphasis"
                  type="text"
                  name="puntajeTotal"
                  min="0"
                  max="10"
                  onInput={clearText}
                  value={datos.puntajeTotal}
                  onChange={handleChange}
                />
              </td>
            </tr>
          </tbody>
        </table>
        <Form.Group className="mt-3 mb-3">
          <Form.Label>
            <strong>Comentarios</strong> (opcional)
          </Form.Label>
          <Form.Control
            disabled={isClosed(user.role, datos.parcial)}
            className="emphasis"
            as="textarea"
            name="comentarios"
            value={datos.comentarios}
            onChange={handleChange}
          />
        </Form.Group>
        {isClosed(user.role, datos.parcial) ? (
          <Link to="/platform">
            <Button variant="primary">Atras</Button>
          </Link>
        ) : (
          <>
            <Link to="/platform">
              <Button variant="info">Atras</Button>
            </Link>{" "}
            <Button type="submit" variant="primary">
              Enviar
            </Button>{" "}
            <Button variant="secondary" onClick={handlerPartialSave}>
              Guardar y continuar mas tarde
            </Button>
          </>
        )}
      </Form>
      <br />
      <Loading show={loading} />
      <ErrorModal show={show} />
    </>
  );
};

export default ReporteInnovacion;
