import { Accordion } from "react-bootstrap";
import { isWebsite } from "../assets/js/functions";

const SecondForm = ({ data }) => {
  const values = JSON.parse(data[0].fields);

  return (
    <div>
      <Accordion>
        <Accordion.Item eventKey="0">
          <Accordion.Header>Datos segunda instancia</Accordion.Header>
          <Accordion.Body>
            <ul>
              {Object.values(values).map((d, i) => {
                return (
                  <li key={i}>
                    <strong>{d.name}</strong>:{" "}
                    {isWebsite(d.value) ? (
                      <a
                        className="text-warning"
                        href={d.value}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Ver Adjunto
                      </a>
                    ) : (
                      d.value || "Falta completar"
                    )}
                  </li>
                );
              })}
            </ul>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default SecondForm;
