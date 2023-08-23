import { Link } from "react-router-dom";
import { Spinner, Table } from "react-bootstrap";
import { useData } from "../context/DataContext";
import { useEffect, useState } from "react";
import { assessmentAvailable, getDataByCategory } from "../services/api";
import AlertMessage from "../components/AlertMessage";
import Logo from "../assets/img/logo_blanco.png";
import ExportButton from "../components/ExportButton";
import { getDbData } from "../services/db";

document.title = "Home";

const Home = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [enable, setEnable] = useState(false);
  const [available, setAvailable] = useState([]);
  const [closed, setClosed] = useState([]);

  const { data } = useData();

  function shortText(texto) {
    const longitudMaxima = 50;
    if (texto.length <= longitudMaxima) {
      return texto;
    }

    const textoAcortado = texto.slice(0, longitudMaxima - 3) + "...";
    return textoAcortado;
  }

  const getClosedAssessments = async () => {
    const attendees = data.map((d) => ({
      name: `${d.name} - ${d.business}`,
      category: d.category,
    }));
    console.log(attendees);
    const scores = await getDbData("puntajes");

    const results = {};

    attendees.forEach((att) => {
      let isClosed = false;
      const matchingEntry = scores.find(
        (s) => s.category === att.category && s.name === att.name
      );

      // console.log(matchingEntry);
      if (matchingEntry) {
        isClosed = true;
      }

      results[att.name] = isClosed;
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
    //Si la clave existe, esta disponible

    return closed && closed[key];
  };

  useEffect(() => {
    async function run() {
      try {
        if (data != undefined) {
          const assessmentClosed = await getClosedAssessments();
          setClosed(assessmentClosed);

          const ready = await processEmails();

          setAvailable(ready); //Datos disponibles para evaluar

          const user = JSON.parse(localStorage.getItem("userData"));

          if (user.firstLogin) {
            window.location.href = "#/changePassword";
          }

          //Si el usuario es un juez, mostrar categorías asignadas
          if (user.role == 1) {
            setEnable(false);
            let forms = getDataByCategory(data);

            setInscriptions(forms);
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
  }, [data, enable]);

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
                          isClosed(`${d.name} - ${d.business}`)
                            ? "bg-danger"
                            : "bg-success"
                        } text-light`}
                      >
                        <strong>
                          {isClosed(`${d.name} - ${d.business}`)
                            ? "Cerrado"
                            : "Habilitado"}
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
              message={"Ocurrio un error al obtener los registros..."}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Home;
