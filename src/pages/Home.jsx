import { Link } from "react-router-dom";
import { Spinner, Table } from "react-bootstrap";
import { useData } from "../context/DataContext";
import { useEffect, useState } from "react";
import { assessmentAvailable, getDataByCategory } from "../services/api";
import AlertMessage from "../components/AlertMessage";
import ExportButton from "../components/ExportButton";
import { getDbData } from "../services/db";
import { shortText } from "../assets/js/functions";

const user = JSON.parse(localStorage.getItem("userData"));

const Home = () => {
  document.title = "Home";

  const Logo =
    "https://premiosostenibilidad.com.ar/wp-content/uploads/2025/05/INSCRIPCIONES-1536x384.webp";

  const [inscriptions, setInscriptions] = useState([]);
  const [enable, setEnable] = useState(false);
  const [filtered, setFiltered] = useState(false);
  const [available, setAvailable] = useState([]);
  const [closed, setClosed] = useState([]);

  const { data } = useData();
  // const data = null;

  const getClosedAssessments = async () => {
    const attendees = data.map((d) => ({
      name: `${d.name} - ${d.business}`,
      category: d.category,
    }));
    const scores = await getDbData("puntajes");
    const results = {};

    attendees.forEach((att) => {
      let isClosed = false;
      const matchingEntry = scores.find(
        (s) =>
          s.category === att.category &&
          s.name === att.name &&
          s.juez === user.name
      );

      if (matchingEntry) {
        isClosed = true;
        if (matchingEntry.state == "") {
          isClosed = "En proceso";
        }
      }

      results[`${att.name} - ${att.category}`] = isClosed;
    });
    return results;
  };

  const processEmails = async () => {
    const emails = data.map((d) => ({
      email: d.email,
      category: d.category,
    }));
    const result = await assessmentAvailable(emails);
    return result;
  };

  const isAvailable = (email) => {
    //Si la clave existe, esta disponible
    return available && available[email] ? "✔" : "❌";
  };
  const isClosed = (key) => {
    //Si la clave existe, esta cerrado
    let res;
    if (typeof closed[key] == "string") {
      res = closed[key];
    } else {
      res = closed[key] ? "Cerrado" : "Habilitado";
    }
    return res;
  };

  const filterEnable = (forms) => {
    const filteredData = forms.filter(
      (f) => isAvailable(`${f.email}-${f.category}`) == "✔"
    );
    return filteredData;
  };

  useEffect(() => {
    async function run() {
      try {
        if (data != undefined) {
          const assessmentClosed = await getClosedAssessments();
          setClosed(assessmentClosed);
          const ready = await processEmails();

          setAvailable(ready); //Datos disponibles para evaluar

          if (user.firstLogin) {
            window.location.href = "#/changePassword";
          }

          //Si el usuario es un juez, mostrar categorías asignadas
          if (user.role == 1) {
            setEnable(false);
            const forms = getDataByCategory(data, user.categories); // Obtener inscripciones segun categoria/s asignadas
            if (forms && forms.length > 0) {
              //Si existen, filtra los datos por las que estan disponibles para evaluar
              const formsEnable = filterEnable(forms);
              setFiltered(true); // Una vez filtradas cambia la bandera filtrado a true
              setInscriptions(formsEnable); //Carga los datos filtrados en el estado que se muestra en la tabla
            }
          } else {
            setEnable(true);
            setInscriptions(data);
          }
        } else {
          setInscriptions(null);
        }
      } catch (error) {
        console.log(error);
      }
    }
    run();
  }, [data, enable, filtered]);

  return (
    <div>
      <div className="mt-5" style={{ backgroundColor: "white" }}>
        <img src={Logo} alt="logo" width="100%" />
        <hr />
        <h2 className="text-center text-decoration-underline mt-3 mt-3">
          Empresas inscriptas
        </h2>
        <hr />
        <br />
      </div>

      {inscriptions != null && inscriptions.length === 0 ? (
        <div className="d-flex text-light spinner-container mt-4">
          <Spinner
            className="mt-4 spinner-size"
            animation="border"
            role="status"
            variant="dark"
          />

          <h4 className="text-dark mt-3 mb-3">
            Obteniendo datos. Por favor espere...
          </h4>
        </div>
      ) : (
        <>
          {inscriptions != null ? (
            <div className="table-responsive">
              {enable ? <ExportButton /> : null}
              <Table striped bordered hover>
                <thead>
                  <tr className="text-center">
                    <th>Nombre</th>
                    <th>Iniciativa</th>
                    <th>Empresa</th>
                    <th>Categoría</th>
                    <th>¿Se puede evaluar?</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {inscriptions.map((d) => (
                    <tr key={d.entry_id}>
                      <td>
                        <Link
                          className="text-danger"
                          to={`/item/${d.entry_id}`}
                        >
                          {d.name || "nombre"}
                        </Link>
                      </td>
                      <td>{shortText(d.initiative)}</td>

                      <td>{shortText(d.business)}</td>
                      <td>{shortText(d.category)}</td>

                      <td className="text-center">
                        {isAvailable(`${d.email}-${d.category}`)}
                      </td>
                      <td
                        className={`text-center ${
                          isClosed(
                            `${d.name} - ${d.business} - ${d.category}`
                          ) == "En proceso"
                            ? "bg-info"
                            : isClosed(
                                `${d.name} - ${d.business} - ${d.category}`
                              ) == "Cerrado"
                            ? "bg-danger"
                            : "bg-success"
                        }
                         text-light`}
                      >
                        <strong>
                          {isClosed(
                            `${d.name} - ${d.business} - ${d.category}`
                          )}
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <AlertMessage
              color={"danger"}
              message={
                "Ocurrió un error al obtener los registros, refresque la pagina e intente nuevamente."
              }
            />
          )}
        </>
      )}
    </div>
  );
};

export default Home;
