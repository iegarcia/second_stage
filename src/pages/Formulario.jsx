import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Form, Button, Alert } from "react-bootstrap";

import { useData } from "../context/DataContext";
import Logo from "../assets/img/logo.png";
import {
  TIMEOUT,
  clearText,
  isClosed,
  showMessage,
  validateMentionScore,
  validateScore,
} from "../assets/js/functions";
import { getAttendeeData, getUser, saveScore, storeData } from "../services/db";
import Loading from "../components/Loading";
import ErrorModal from "../components/ErrorModal";

const user = JSON.parse(localStorage.getItem("userData"));

const Formulario = () => {
  document.title = "Formulario de Evaluacion";

  const { id } = useParams();
  const { data } = useData();
  // const data = null;

  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const [datos, setDatos] = useState({
    personaEmpresaOrganizacion: "",
    iniciativa: "",
    categoria: "",
    juez: "",
    puntajes: {
      iniciativaGeneral: "",
      gestionAmbiental: "",
      gestionSocial: "",
      gestionEconomica: "",
    },
    premioJustificacion: "",
    puntajeDiversidadInclusion: "",
    mencionDiversidad: "",
    puntajeCambioClimatico: "",
    mencionCambioClimatico: "",
    puntajeTotal: "",
    comentarios: "",
    parcial: true,
    state: "",
    aceptacionReglamento: false,
  });

  const navigate = useNavigate();

  const getTotalScore = () => {
    const iniciativaGeneral = parseInt(datos.puntajes.iniciativaGeneral) || 0;
    const gestionAmbiental = parseInt(datos.puntajes.gestionAmbiental) || 0;
    const gestionSocial = parseInt(datos.puntajes.gestionSocial) || 0;
    const gestionEconomica = parseInt(datos.puntajes.gestionEconomica) || 0;

    return (
      iniciativaGeneral + gestionAmbiental + gestionSocial + gestionEconomica
    );
  };

  useEffect(() => {
    async function run() {
      try {
        setLoading(true);
        if (datos.personaEmpresaOrganizacion != "") {
          let currentData = await getAttendeeData(
            "formulario_evaluacion",
            `${datos.iniciativa} - ${datos.juez}`
          );

          if (currentData && currentData.juez === user.name) {
            setDatos(currentData);
          }

          setLoading(false);
        }
      } catch (error) {
        console.log(error);
      }
    }

    run();
  }, [datos.personaEmpresaOrganizacion]);

  useEffect(() => {
    if (data === null || data == undefined) {
      datos["parcial"] = false;
      setLoading(false);
      setShow(true);
      return;
    }

    if (data.length > 0) {
      setLoading(true);
      const header = data.find((d) => d.entry_id === id);

      if (header) {
        setHeaderData(header);

        setDatos({
          ...datos,
          personaEmpresaOrganizacion: `${header.name} - ${header.business}`,
          iniciativa: header.initiative,
          categoria: header.category,
          juez: user.name,
        });
      }
      setLoading(false);
    }

    const total = getTotalScore();
    setDatos((prevState) => ({
      ...prevState,
      puntajeTotal: total,
    }));
  }, [data, datos.puntajes, datos.puntajeTotal]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setDatos((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };
  const handleChangePuntaje = (event) => {
    const { name, value } = event.target;
    setDatos((prevState) => ({
      ...prevState,
      puntajes: {
        ...prevState.puntajes,
        [name]: value,
      },
    }));
  };

  const handlerInput = (e) => {
    const { name, value } = e.target;
    clearText(e);

    if (
      value !== "" &&
      (name == "puntajeCambioClimatico" || name == "puntajeDiversidadInclusion")
    ) {
      if (!validateMentionScore(value)) {
        showMessage("Utilice escala del 1 al 10", "error");
        e.target.value = "";
      }
    } else {
      if (!validateScore(value)) {
        showMessage("El puntaje maximo es de 25", "error");
        e.target.value = "";
      }
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setDatos((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const handlerPartialSave = async () => {
    datos["parcial"] = true;
    if (!datos["aceptacionReglamento"]) {
      showMessage(
        "Debe marcar la casilla de conformidad para continuar",
        "error"
      );
    } else {
      try {
        setLoading(true);
        await storeData(
          "formulario_evaluacion",
          datos,
          `${datos.iniciativa} - ${datos.juez}`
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
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    datos["parcial"] = false;
    datos["state"] = "closed";

    try {
      setLoading(true);

      await storeData(
        "formulario_evaluacion",
        datos,
        `${datos.iniciativa} - ${datos.juez}`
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
    <div className="form">
      <img src={Logo} alt="logo" width="100%" />
      <Alert variant="info" hidden={!isClosed(user.role, datos.parcial)}>
        Este formulario se encuentra cerrado, por lo tanto no se admiten
        modificaciones
      </Alert>

      <div className="form-header">
        <h6 className="form-header-title">
          PREMIO BRITCHAM ARGENTINA AL LIDERAZGO SOSTENIBLE 2023
        </h6>
        <h6 className="form-header-title">
          PLANILLA DE EVALUACIÓN - PRIMERA INSTANCIA
        </h6>
        <span>Categoría participación:</span>&nbsp;
        <span className="text-yellow text-uppercase">
          <strong>{headerData ? headerData.category : "Cargando..."}</strong>
        </span>
      </div>

      <br />
      <Form onSubmit={handleSubmit}>
        <h6>
          <strong>DATOS PARTICIPANTE</strong>
        </h6>
        <br />
        <table className="table">
          <tbody>
            <tr>
              <td>
                <Form.Label>Persona l Empresa l Organización:</Form.Label>
              </td>
              <td>
                {headerData
                  ? `${headerData.name} - ${headerData.business}`
                  : "Cargando..."}
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>Nombre Iniciativa:</Form.Label>
              </td>
              <td>{headerData ? headerData.initiative : "Cargando..."}</td>
            </tr>
          </tbody>
        </table>
        <br />
        <table className="table">
          <tbody>
            <tr>
              <td className="bg-darkGreen">
                <strong className="text-light">
                  EVALUACION - Puntaje maximo: 100
                </strong>
              </td>

              <td className="bg-darkGreen">
                <strong className="text-light">Puntaje</strong>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>
                  <strong>1. Iniciativa General</strong> (máx. 25 puntos)
                </Form.Label>
                <p className="score-description">
                  Cruza horizontalmente las 3 dimensiones: ambiental, social y
                  económica. <br />
                  <br />
                  Innovación l Escalabilidad l Replicabilidad l Contribución a
                  los ODS y sus metas l Herramientas de medición de impacto l
                  Enfoque de largo plazo l Resultados 2021 a la fecha
                </p>
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="0"
                  max="25"
                  name="iniciativaGeneral"
                  className="light-emphasis"
                  value={datos.puntajes.iniciativaGeneral}
                  onChange={handleChangePuntaje}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>
                  <strong>Dimensión Gestión Ambiental</strong> (máx. 25 puntos)
                </Form.Label>
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="0"
                  max="25"
                  name="gestionAmbiental"
                  className="light-emphasis"
                  value={datos.puntajes.gestionAmbiental}
                  onChange={handleChangePuntaje}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>
                  <strong>Dimensión Gestión Social</strong> (máx. 25 puntos)
                </Form.Label>
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="0"
                  max="25"
                  name="gestionSocial"
                  className="light-emphasis"
                  value={datos.puntajes.gestionSocial}
                  onChange={handleChangePuntaje}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>
                  <strong>Dimensión Gestión Económica</strong> (máx. 25 puntos)
                </Form.Label>
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="0"
                  max="25"
                  name="gestionEconomica"
                  className="light-emphasis"
                  value={datos.puntajes.gestionEconomica}
                  onChange={handleChangePuntaje}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label>
                  <strong>PUNTAJE TOTAL:</strong>
                </Form.Label>
              </td>
              <td>
                <Form.Control
                  readOnly
                  disabled
                  className="emphasis"
                  type="text"
                  name="puntajeTotal"
                  value={datos.puntajeTotal}
                />
              </td>
            </tr>
          </tbody>
        </table>
        <Form.Group>
          <Form.Label className="prize-initiative">
            ¿Considera que la Iniciativa merece ser premiada?
          </Form.Label>
          <Form.Control
            className="light-emphasis"
            as="textarea"
            placeholder="Responder SI o NO y justificar brevemente"
            rows={3}
            name="premioJustificacion"
            value={datos.premioJustificacion}
            onChange={handleChange}
            disabled={isClosed(user.role, datos.parcial)}
          />
        </Form.Group>
        <br />
        <div className="form-header">
          <p>
            <strong>MENCIONES ESPECIALES</strong> <br />
            De aplicar, utilizar escala 1 a 10 puntos por Mencion
          </p>
        </div>
        <table className="table">
          <tbody>
            <tr>
              <td>
                <Form.Label>
                  ¿La iniciativa merece una mención especial por su compromiso
                  con la <strong>Diversidad e Inclusión</strong> ? Responder
                  SI-NO / Puntaje otorgado:
                </Form.Label>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Control
                  as="textarea"
                  className="emphasis"
                  placeholder="Breve justificacion"
                  rows={3}
                  name="mencionDiversidad"
                  value={datos.mencionDiversidad}
                  onChange={handleChange}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="1"
                  max="10"
                  className="emphasis"
                  placeholder="Puntaje otorgado"
                  name="puntajeDiversidadInclusion"
                  value={datos.puntajeDiversidadInclusion}
                  onChange={handleChange}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
          </tbody>
        </table>
        <table className="table">
          <tbody>
            <tr>
              <td>
                <Form.Label>
                  ¿La iniciativa merece una mención especial por promover y/o
                  generar acciones de mitigación, adaptación o resiliencia
                  respecto a los efectos negativos del{" "}
                  <strong>Cambio Climático?</strong>
                  <br />
                  Responder SI-NO / Puntaje otorgado:
                </Form.Label>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Control
                  as="textarea"
                  className="emphasis"
                  placeholder="Breve justificacion"
                  rows={3}
                  name="mencionCambioClimatico"
                  value={datos.mencionCambioClimatico}
                  onChange={handleChange}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
              <td>
                <Form.Control
                  type="text"
                  min="1"
                  max="10"
                  className="emphasis"
                  placeholder="Puntaje otorgado"
                  name="puntajeCambioClimatico"
                  value={datos.puntajeCambioClimatico}
                  onChange={handleChange}
                  onInput={handlerInput}
                  disabled={isClosed(user.role, datos.parcial)}
                />
              </td>
            </tr>
          </tbody>
        </table>
        <Form.Label>
          <strong>COMENTARIOS</strong> (opcional)
        </Form.Label>
        <Form.Group>
          <Form.Control
            as="textarea"
            className="text-dark"
            style={{ backgroundColor: "#b18fcc" }}
            rows={3}
            name="comentarios"
            value={datos.comentarios}
            onChange={handleChange}
            disabled={isClosed(user.role, datos.parcial)}
          />
        </Form.Group>
        <br />
        <Form.Group>
          <Form.Check
            required
            className="text-semibold emphasis"
            type="checkbox"
            name="aceptacionReglamento"
            id="aceptacionReglamento"
            label="Manifiesto estar conforme con el Reglamento de Jurado y no poseer vínculos directos con la organización o personas concursante, o competidores, que me impidan ser objetivo en la emisión de mi voto."
            checked={datos.aceptacionReglamento}
            onChange={handleCheckboxChange}
            disabled={isClosed(user.role, datos.parcial)}
          />
        </Form.Group>
        <br />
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
    </div>
  );
};

export default Formulario;
