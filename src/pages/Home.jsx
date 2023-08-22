import { Link } from "react-router-dom";
import { Spinner, Table } from "react-bootstrap";
import { useData } from "../context/DataContext";
import { useEffect, useState } from "react";
import { evaluationAvailable, getDataByCategory } from "../services/api";
import AlertMessage from "../components/AlertMessage";
import Logo from "../assets/img/logo_blanco.png";
import ExportButton from "../components/ExportButton";

const Home = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [enable, setEnable] = useState(false);
  const [available, setAvailable] = useState([]);

  const { data } = useData();

  document.title = "Home";

  function shortText(texto) {
    const longitudMaxima = 50;
    if (texto.length <= longitudMaxima) {
      return texto;
    }

    const textoAcortado = texto.slice(0, longitudMaxima - 3) + "...";
    return textoAcortado;
  }

  const processEmails = async () => {
    const emails = data.map((d) => d.email);
    const result = await evaluationAvailable(emails);
    return result;
  };

  const isAvailable = (email) => {
    //Si la clave existe, esta disponible
    return available && available[email] ? "✔" : "❌";
  };

  useEffect(() => {
    async function run() {
      try {
        if (data != undefined) {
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

  // useEffect(() => {
  //   async function run() {
  //     if (data != undefined) {
  //       const ready = await processEmails();
  //       setAvailable(ready);
  //       console.log(available);
  //     }
  //   }
  //   run();
  // }, [data]);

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
                      {/* {console.log(available["jlvega@naturgy.com.ar"])} */}
                      <td className="text-center">{isAvailable(d.email)}</td>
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
