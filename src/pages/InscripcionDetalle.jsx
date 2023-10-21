import { useEffect, useState } from "react";
import { getDataById, getSecondForm } from "../services/api";
import { Link, useParams } from "react-router-dom";
import { Button, Spinner } from "react-bootstrap";
import AlertMessage from "../components/AlertMessage";

import {
  businessCategories,
  formatData,
  isEmail,
  isWebsite,
  redirectToEval,
} from "../assets/js/functions";
import { exportToPDF } from "../services/export";

const InscripcionDetalle = () => {
  const { id } = useParams();
  const [attendeeData, setAttendeeData] = useState([]);

  const [link, setLink] = useState(null);

  const user = JSON.parse(localStorage.getItem("userData"));

  document.title = "Presentacion";

  useEffect(() => {
    async function run() {
      const data = await getDataById(id);
      if (data != undefined) {
        const email = isEmail(data[1].value) ? data[1].value : data[0].value;
        const category = businessCategories.includes(data[2].value)
          ? data[2].value
          : data[3].value;

        const form = await getSecondForm(category, email);
        if (form.length > 0) {
          setLink(redirectToEval(form[0].form_id, form[0].entry_id, id));

          const results = formatData(form[0].fields);

          setAttendeeData(results);
        } else {
          setAttendeeData(null);
        }
      } else {
        setAttendeeData(null);
      }
    }
    run();
  }, [id]);

  const validateCategory = (category) => {
    return (
      category !=
        "Innovación en Reporte de Sostenibilidad - Aplica a organizaciones que reporten desde hace más de 3 años" &&
      category !=
        "Reporte de Sostenibilidad - Aplica a organizaciones que reporten hace 3 años máximo (o 4 años si el reporte fuese bienal)" &&
      category != "Reporte Integrado"
    );
  };

  const handlerExport = () => {
    const filename = `${attendeeData[0].value}-${attendeeData[1].value}`;

    exportToPDF(attendeeData, filename);
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      {attendeeData != null && attendeeData.length === 0 ? (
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
          <br />
          {attendeeData != null ? (
            <>
              <h2 className="text-center text-decoration-underline" id="top">
                Presentación
              </h2>
              <hr />
              <Button
                className="mb-3"
                variant="danger"
                onClick={handlerExport}
                disabled={!link ? true : false}
              >
                Exportar a PDF
              </Button>
              <div className="sticky-buttons-container">
                <Button
                  className="mb-3"
                  variant="warning"
                  onClick={() => scrollToSection("top")}
                >
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 1024 1024"
                    height="1em"
                    width="1em"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M868 545.5L536.1 163a31.96 31.96 0 0 0-48.3 0L156 545.5a7.97 7.97 0 0 0 6 13.2h81c4.6 0 9-2 12.1-5.5L474 300.9V864c0 4.4 3.6 8 8 8h60c4.4 0 8-3.6 8-8V300.9l218.9 252.3c3 3.5 7.4 5.5 12.1 5.5h81c6.8 0 10.5-8 6-13.2z"></path>
                  </svg>
                </Button>
                <Button
                  className="mb-5"
                  variant="warning"
                  onClick={() => scrollToSection("evaluar")}
                >
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 1024 1024"
                    height="1em"
                    width="1em"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M862 465.3h-81c-4.6 0-9 2-12.1 5.5L550 723.1V160c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v563.1L255.1 470.8c-3-3.5-7.4-5.5-12.1-5.5h-81c-6.8 0-10.5 8.1-6 13.2L487.9 861a31.96 31.96 0 0 0 48.3 0L868 478.5c4.5-5.2.8-13.2-6-13.2z"></path>
                  </svg>
                </Button>
              </div>
              <ul>
                {attendeeData.map((ad) => {
                  return (
                    <>
                      {validateCategory(attendeeData[3].value) ? (
                        ad.idx == 7 ? (
                          <>
                            <br />
                            <h3>Impacto Ambiental</h3> <br />
                          </>
                        ) : ad.idx == 11 ? (
                          <>
                            <br />
                            <h3>Impacto Social</h3> <br />
                          </>
                        ) : ad.idx == 15 ? (
                          <>
                            <br />
                            <h3>Impacto Económico</h3> <br />
                          </>
                        ) : ad.idx == 17 ? (
                          <>
                            <br />
                            <h3>Marco general de la iniciativa</h3> <br />
                          </>
                        ) : null
                      ) : null}
                      <li>
                        <strong>{ad.name}</strong>{" "}
                        {isWebsite(ad.value) ? (
                          <a href={ad.value} target="_blank">
                            Ver Adjunto
                          </a>
                        ) : ad.value.includes("\r\n") ? (
                          <div
                            dangerouslySetInnerHTML={{
                              __html: ad.value.replace(/\r\n/g, "<br />"),
                            }}
                          />
                        ) : (
                          <>
                            <br />
                            {ad.value || "Falta Completar"}
                            <br />
                          </>
                        )}
                      </li>
                      <hr />
                    </>
                  );
                })}
              </ul>
              <br />
              <br />
              <AlertMessage
                hide={link ? true : false}
                color={"info"}
                message={
                  "El formulario se habilitara cuando esten los datos de la segunda instancia de inscripcion esten disponibles"
                }
              />
              <Link to="/platform">
                <Button className="mb-5" variant="primary">
                  Volver
                </Button>
              </Link>{" "}
              <Link to={link ? link : ""}>
                <Button
                  className="mb-5"
                  variant="success"
                  disabled={!link ? true : false}
                  id="evaluar"
                >
                  {user.role == 2 ? "Seguimiento de evaluacion" : "Evaluar"}
                </Button>
              </Link>
            </>
          ) : (
            <AlertMessage
              color={"danger"}
              message={
                "Ocurrio un error al obtener los registros o el participante no ha completado la postulación"
              }
            />
          )}
        </>
      )}
    </div>
  );
};

export default InscripcionDetalle;
