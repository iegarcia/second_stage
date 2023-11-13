import { useEffect, useState } from "react";
import { Form, Button } from "react-bootstrap";
import Logo from "../../assets/img/logo.png";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { TIMEOUT, isClosed, showMessage } from "../../assets/js/functions";
import { getAttendeeData, saveScore, storeData } from "../../services/db";
import Loading from "../../components/Loading";
import ErrorModal from "../../components/ErrorModal";
import AlertMessage from "../../components/AlertMessage";

const user = JSON.parse(localStorage.getItem("userData"));

const ReporteIntegrado = () => {
  document.title = "Reporte Integrado";

  const { integrado } = useData();

  const navigate = useNavigate();
  const { id } = useParams();

  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const [datos, setDatos] = useState({
    personaEmpresaOrganizacion: "",
    nombreAnioReporte: "",
    juez: "",
    categoria: "Reporte Integrado",
    puntajes: {
      descripcionGeneral: "",
      gobiernoCorporativo: "",
      modeloNegocio: "",
      riesgosOportunidades: "",
      estrategiaRecursos: "",
      desempeno: "",
      perspectivasFuturas: "",
      basesElaboracionPresentacion: "",
    },
    puntajeTotal: "",
    comentarios: "",
    parcial: true,
    state: "",
    aceptacionReglamento: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDatos({ ...datos, [name]: value });
  };

  const handleChangePuntaje = (event) => {
    const { name, value } = event.target;
    setDatos({
      ...datos,
      puntajes: {
        ...datos.puntajes,
        [name]: value,
      },
    });
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setDatos((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const getTotalScore = () => {
    const puntajes = Object.values(datos.puntajes);
    const totalPuntaje = puntajes.reduce(
      (acc, puntaje) => acc + Number(puntaje),
      0
    );
    return totalPuntaje;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    datos["parcial"] = false;
    datos["state"] = "closed";

    try {
      setLoading(true);
      await storeData(
        "integrado",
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
      showMessage("Ocurrio un error!", "error");
    }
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
          "integrado",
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
    }
  };
  useEffect(() => {
    async function run() {
      try {
        setLoading(true);
        if (datos.personaEmpresaOrganizacion != "") {
          let currentData = await getAttendeeData(
            "integrado",
            `${datos.nombreAnioReporte} - ${datos.juez}`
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
    if (integrado === null || integrado === undefined) {
      datos["parcial"] = false;
      setLoading(false);
      setShow(true);
      return;
    }

    if (integrado.length > 0) {
      const formData = integrado.find((d) => d.entry_id === id);
      if (formData) {
        const formFields = JSON.parse(formData.fields);
        const header = {
          name: formFields[1].value,
          business: formFields[2].value,
          report: formFields[4].value,
        };

        setHeaderData(header);

        setDatos({
          ...datos,
          personaEmpresaOrganizacion: `${header.name} - ${header.business}`,
          nombreAnioReporte: header.report,
          juez: user.name,
        });
      }
    }

    const total = getTotalScore();
    setDatos((prevState) => ({
      ...prevState,
      puntajeTotal: total,
    }));
  }, [integrado, id, datos.puntajes, datos.puntajeTotal]);

  return (
    <>
      <img src={Logo} alt="logo" width="100%" />
      <AlertMessage
        color="info"
        hide={!isClosed(user.role, datos.parcial)}
        message="Este formulario se encuentra cerrado, por lo tanto no se admiten
        modificaciones"
      />
      <div>
        <h4 className="text-cian">
          Premio BritCham Argentina al Liderazgo Sostenible 2023
        </h4>
        <h4>
          <strong>Planilla de Evaluación</strong>
        </h4>
        <span>
          <strong>REPORTE INTEGRADO</strong>
        </span>
      </div>
      <br />
      <table className="table">
        <tbody>
          <tr>
            <td>
              <Form.Label style={{ fontSize: "0.8em" }}>
                Nombre Empresa / Organización:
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
                Nombre - Año del Reporte:
              </Form.Label>
            </td>
            <td style={{ fontSize: "0.8em" }}>
              {headerData ? headerData.report : "Cargando..."}
            </td>
          </tr>
        </tbody>
      </table>
      <br />
      <Form onSubmit={handleSubmit}>
        <table className="table">
          <tbody>
            <tr>
              <td className="text-light bg-cian">CRITERIOS DE EVALUACIÓN</td>
              <td className="text-light bg-cian text-center">
                Intervalo puntaje
              </td>
              <td className="text-light bg-cian text-center">Puntaje</td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Descripción general de la organización y de su entorno externo
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada.
                  <br />
                  Guía: identifica misión, visión, valores éticos y culturales,
                  principales actividades y mercados, etc. (interno). | Factores
                  legales, comerciales, políticos, ambientales que pudieran
                  afectar a la organización (externo)
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="descripcionGeneral"
                  value={datos.puntajes.descripcionGeneral}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Gobierno Corporativo
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: estructura de gobierno y liderazgo, proceso para la toma
                  de decisiones, modelos de compensaciones, acciones de los
                  órganos de gobierno para monitorear la gestión estratégica.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="gobiernoCorporativo"
                  value={datos.puntajes.gobiernoCorporativo}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Modelo de Negocio
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: descripción de sus actividades, principales negocios,
                  resultados obtenidos, identificación de los grupos de interés
                  relevantes, identificación de resultados positivos y negativos
                  de la gestión.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="modeloNegocio"
                  value={datos.puntajes.modeloNegocio}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Riesgos y oportunidades
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: identifica los principales riesgos que podrían afectar a
                  la organización tanto internos como externos y enuncia
                  principales medidas adoptadas para mitigar los riesgos más
                  relevantes.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="riesgosOportunidades"
                  value={datos.puntajes.riesgosOportunidades}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Estrategia y asignación de recursos
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: identifica los principales objetivos estratégicos de
                  corto, mediano y largo plazo como así también la asignación de
                  recursos para el logro de esos objetivos.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="estrategiaRecursos"
                  value={datos.puntajes.estrategiaRecursos}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">Desempeño</Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: expone información cuali y cuantitativa respecto del
                  desempeño de la organización tanto financiero como también
                  medido en términos ambientales o sociales. Vínculo evolutivo
                  respecto del último reporte y estado en que se encuentra la
                  relación con los grupos de interés.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="desempeno"
                  value={datos.puntajes.desempeno}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Perspectivas futuras
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: expone Las expectativas de la organización sobre el
                  entorno externo al que tenga que hacer frente a corto, medio y
                  largo plazo y el modo en que esto afectará a la organización y
                  como está equipada en la actualidad para responder a los
                  principales desafíos.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="perspectivasFuturas"
                  value={datos.puntajes.perspectivasFuturas}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Bases para la elaboración y presentación
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                  <br />
                  Guía: describe el proceso de determinación de la materialidad,
                  el alcance del informe y un resumen de los marcos utilizados
                  para evaluar los asuntos materiales.
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="basesElaboracionPresentacion"
                  value={datos.puntajes.basesElaboracionPresentacion}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  PUNTAJE MAXIMO: 24
                </Form.Label>
              </td>
              <td></td>
              <td>
                <Form.Control
                  type="text"
                  className="emphasis"
                  min="0"
                  name="puntajeTotal"
                  value={datos.puntajeTotal}
                  onChange={handleChange}
                  disabled
                />
              </td>
            </tr>
          </tbody>
        </table>
        <h5 className="exception-comments">
          Comentarios (utilizar como excepción):
        </h5>
        <Form.Group>
          <Form.Control
            as="textarea"
            className="light-emphasis"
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
            type="checkbox"
            className="text-semibold emphasis"
            id="aceptacionReglamento"
            name="aceptacionReglamento"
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
    </>
  );
};

export default ReporteIntegrado;
