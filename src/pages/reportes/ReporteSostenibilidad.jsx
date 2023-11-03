import { useEffect, useState } from "react";
import { Form, Button } from "react-bootstrap";
import Logo from "../../assets/img/logo.png";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { getAttendeeData, saveScore, storeData } from "../../services/db";
import { TIMEOUT, isClosed, showMessage } from "../../assets/js/functions";
import Loading from "../../components/Loading";
import ErrorModal from "../../components/ErrorModal";
import AlertMessage from "../../components/AlertMessage";

const user = JSON.parse(localStorage.getItem("userData"));

const ReporteSostenibilidad = () => {
  document.title = "Reporte de Sostenibilidad";

  const { id } = useParams();
  const { sostenibilidad } = useData();
  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    personaEmpresaOrganizacion: "",
    nombreAnioReporte: "",
    categoria:
      "Reporte de Sostenibilidad - Aplica a organizaciones que reporten hace 3 años máximo (o 4 años si el reporte fuese bienal)",
    juez: "",
    puntajes: {
      cartaGerenciaGeneral: "",
      usoLineamientos: "",
      aplicacionMetodologia: "",
      descripcionMetodologia: "",
      descripcionValores: "",
      compromisosDireccion: "",
      existenciaPoliticaSostenibilidad: "",
      descripcionIdentificacionGruposInteres: "",
      descripcionProcesosDialogo: "",
      alineadoObjetivosDesarrolloSostenible: "",
      desempenoEconomico: "",
      desempenoAmbiental: "",
      desempenoSocial: "",
      sistemaGobernanza: "",
      relacionVariablesEconomicas: "",
      factoresEquilibrio: "",
      factoresComparabilidad: "",
      factoresPrecisión: "",
      factoresPeriodicidad: "",
      factoresClaridad: "",
      factoresVerificación: "",
    },
    puntajeTotal: "0",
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
  const getTotalScore = () => {
    const puntajes = Object.values(datos.puntajes);
    const totalPuntaje = puntajes.reduce(
      (acc, puntaje) => acc + Number(puntaje),
      0
    );
    return totalPuntaje;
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
          "sostenibilidad",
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

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setDatos((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    datos["parcial"] = false;
    datos["state"] = "closed";

    try {
      setLoading(true);
      await storeData(
        "sostenibilidad",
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

  useEffect(() => {
    async function run() {
      try {
        setLoading(true);
        if (datos.personaEmpresaOrganizacion != "") {
          let currentData = await getAttendeeData(
            "sostenibilidad",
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
    if (sostenibilidad === null || sostenibilidad == undefined) {
      datos["parcial"] = false;
      setLoading(false);
      setShow(true);
      return;
    }

    if (sostenibilidad.length > 0) {
      const formData = sostenibilidad.find((d) => d.entry_id === id);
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
  }, [sostenibilidad, id, datos.puntajes, datos.puntajeTotal]);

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
          <strong>REPORTE DE SOSTENIBILIDAD</strong>
        </span>
      </div>
      <br />
      <table className="table">
        <tbody>
          <tr>
            <td>
              <Form.Label style={{ fontSize: "0.8em" }}>
                NOMBRE EMPRESA/ORGANIZACIÓN:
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
                NOMBRE/AÑO REPORTE:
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
                  Carta de Gerencia General (o máxima autoridad) sobre la visión
                  estratégica
                </Form.Label>
              </td>
              <td className="text-center">0-1</td>
              <td>
                <Form.Control
                  as="select"
                  name="cartaGerenciaGeneral"
                  value={datos.puntajes.cartaGerenciaGeneral}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option>Seleccione</option>
                  <option value="1">SI</option>
                  <option value="0">NO</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Uso de lineamientos reconocidos mundialmente (ej. GRI/IIRC)
                </Form.Label>
              </td>
              <td className="text-center">0-1</td>
              <td>
                <Form.Control
                  as="select"
                  name="usoLineamientos"
                  value={datos.puntajes.usoLineamientos}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="1">SI</option>
                  <option value="0">NO</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Aplicación nueva metodología de Estándares GRI
                </Form.Label>
              </td>
              <td className="text-center">0-1</td>
              <td>
                <Form.Control
                  as="select"
                  name="aplicacionMetodologia"
                  value={datos.puntajes.aplicacionMetodologia}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="1">SI</option>
                  <option value="0">NO</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Describe la metodología seguida para determinar la
                  materialidad
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: describe la metodología |
                  3: descripción ampliamente detallada
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="descripcionMetodologia"
                  value={datos.puntajes.descripcionMetodologia}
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
                  Describe la declaración de valores de la empresa
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: la declaración existe | 3:
                  declaración ampliamente detallada
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="descripcionValores"
                  value={datos.puntajes.descripcionValores}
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
                  Refleja específicamente los compromisos asumidos por la
                  Dirección de la empresa con relación a la gestión sostenible
                </Form.Label>
                <p className="reference-text">
                  0: no hay compromisos a futuro | 1: existen enunciados algunos
                  compromisos | 2: se expresan los compromisos con suficiente
                  nivel de detalle para facilitar futuras evaluaciones sobre el
                  logro
                </p>
              </td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="compromisosDireccion"
                  value={datos.puntajes.compromisosDireccion}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Refleja la existencia de una política de Sostenibilidad, ya
                  sea global adaptada a la realidad local ,o una política
                  desarrollada localmente
                </Form.Label>
                <p className="reference-text">
                  0: no refleja la existencia de la política de RS | 1: existe
                  una política enunciada a alto nivel | 2: existe una política
                  corporativa aplicada al negocio local | 3: se refleja en el
                  reporte que la política de RS responde a la realidad local
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="existenciaPoliticaSostenibilidad"
                  value={datos.puntajes.existenciaPoliticaSostenibilidad}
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
                  Describe la metodología y criterios utilizados para la
                  identificación de los grupos de interés relevantes
                </Form.Label>
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: describe la metodología |
                  3: descripción ampliamente detallada
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="descripcionIdentificacionGruposInteres"
                  value={datos.puntajes.descripcionIdentificacionGruposInteres}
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
                  Describe los procesos de diálogo llevados a cabo con los
                  grupos de interés
                </Form.Label>
                <p className="reference-text">
                  0: no hay alusión a diálogos efectuados | 1: se menciona que
                  se hicieron diálogos | 2: se describe detalladamente el
                  enfoque metodológico aplicado para los diálogos con los
                  públicos de interés.
                </p>
              </td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="descripcionProcesosDialogo"
                  value={datos.puntajes.descripcionProcesosDialogo}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  Alineado con los Objetivos de Desarrollo Sostenible de
                  Naciones Unidas
                </Form.Label>
                <p className="reference-text">
                  0: No los menciona l 1: Menciona integración con ODS l 2:
                  Identifica acciones puntuales de sus contribuciones l 3:
                  Presenta datos cuantitativos precisos de sus contribuciones a
                  las metas identificadas
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="alineadoObjetivosDesarrolloSostenible"
                  value={datos.puntajes.alineadoObjetivosDesarrolloSostenible}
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
              <td colSpan="3">
                <strong>Sobre el reporte de desempeño:</strong>
              </td>
            </tr>
            <tr>
              <td>
                Incluye información relacionada con el desempeño en la dimensión
                económica
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="desempenoEconomico"
                  value={datos.puntajes.desempenoEconomico}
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
                Incluye información relacionada con el desempeño en la dimensión
                ambiental
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="desempenoAmbiental"
                  value={datos.puntajes.desempenoAmbiental}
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
                Incluye información relacionada con el desempeño en la dimensión
                social
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="desempenoSocial"
                  value={datos.puntajes.desempenoSocial}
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
                <p className="reference-text">
                  0: no hay información sobre esta dimensión | 1: hay
                  información básica (cualitativa) | 2: hay información cuali y
                  cuantitativa | 3: Se encuentra amplio detalle sobre el
                  desempeño respectivo, incluyendo varios indicadores e
                  información complementaria
                </p>
              </td>
            </tr>
            <tr>
              <td>
                Incluye información relacionada con su sistema de gobernanza
                incluyendo acciones que promuevan la transparencia,
                comportamiento ético, aplicación de prácticas de negocio
                transparentes
                <p className="reference-text">
                  0: no | 1: descripción básica | 2: describe el sistema de
                  gobierno corporativo | 3: descripción del gobierno corporativo
                  con amplio grado de detalle
                </p>
              </td>
              <td className="text-center">0-3</td>
              <td>
                <Form.Control
                  as="select"
                  name="sistemaGobernanza"
                  value={datos.puntajes.sistemaGobernanza}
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
                Indica la relación entre las variables económicas y financieras
                del negocio y las dimensiones social y ambiental
                <p className="reference-text">
                  0: no se indica | 1: se indica parcialmente | 2: se expone
                  claramente la relación entre variables económicas y el
                  desempeño social y ambiental
                </p>
              </td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="relacionVariablesEconomicas"
                  value={datos.puntajes.relacionVariablesEconomicas}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td colSpan="3">
                <strong>
                  En cuanto a los factores de calidad considerados por GRI (G4):
                </strong>
              </td>
            </tr>
            <tr>
              <td>Equilibrio de la información expuesta</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresEquilibrio"
                  value={datos.puntajes.factoresEquilibrio}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>Comparabilidad</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresComparabilidad"
                  value={datos.puntajes.factoresComparabilidad}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>Precisión de la información</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresPrecisión"
                  value={datos.puntajes.factoresPrecisión}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>Periodicidad</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresPeriodicidad"
                  value={datos.puntajes.factoresPeriodicidad}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>Claridad</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresClaridad"
                  value={datos.puntajes.factoresClaridad}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>Existencia de Verificación Externa</td>
              <td className="text-center">0-2</td>
              <td>
                <Form.Control
                  as="select"
                  name="factoresVerificación"
                  value={datos.puntajes.factoresVerificación}
                  onChange={handleChangePuntaje}
                  disabled={isClosed(user.role, datos.parcial)}
                >
                  <option value="">Seleccione</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </Form.Control>
              </td>
            </tr>
            <tr>
              <td>
                <p className="reference-text">
                  0: no se percibe el factor de calidad | 1: el factor de
                  calidad está presente | 2: excede ampliamente la calidad la
                  forma en que este factor está presente en el reporte
                </p>
              </td>
            </tr>
            <tr>
              <td>
                <Form.Label className="text-semibold">
                  PUNTAJE MAXIMO: 48
                </Form.Label>
              </td>
              <td></td>
              <td>
                <Form.Control
                  disabled
                  type="text"
                  className="emphasis"
                  min="0"
                  name="puntajeTotal"
                  value={datos.puntajeTotal}
                  onChange={handleChange}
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
            <Button variant="info">Atras</Button>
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

export default ReporteSostenibilidad;
