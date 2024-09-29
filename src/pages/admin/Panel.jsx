import { Link } from "react-router-dom";
import { Alert, Button, Card } from "react-bootstrap";
import ExportData from "../../components/ExportData";
import DeleteButton from "../../components/DeleteButton";

const Panel = () => {
  document.title = "Panel de control";

  return (
    <>
      <h2 className="text-center">Panel de control del administrador</h2>
      <hr />
      <div className="row justify-content-around">
        <div className="col-md-3">
          <Card className="bg-warning">
            <Link to={"/addJudge"} className="text-decoration-none text-light">
              <Card.Body>
                <Card.Title>Asignar Jueces y auditores</Card.Title>

                <Card.Text>
                  Elija las personas encargadas de evaluar las propuestas
                </Card.Text>
              </Card.Body>
            </Link>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="bg-info">
            <Link to={"/ranking"} className="text-decoration-none text-light">
              <Card.Body>
                <Card.Title>Ranking de categorias</Card.Title>
                <Card.Text>Visualize como va avanzando la evaluacion</Card.Text>
              </Card.Body>
            </Link>
          </Card>
        </div>
        {/* <div className="col-md-3">
          <Card className="bg-dark">
            <Link
              to={"/dividirpropuestas"}
              className="text-decoration-none text-light"
            >
              <Card.Body>
                <Card.Title>Dividir Propuestas (opcional)</Card.Title>
                <Card.Text>Elija que jueces revisan que propuestas</Card.Text>
              </Card.Body>
            </Link>
          </Card>
        </div> */}
      </div>
      <hr />

      <div className="border border-2 border-danger p-3">
        <h3 className="text-center">Zona de peligro</h3>
        <hr />
        <Alert variant="primary text-center">
          Esta sección incluye lo relacionado a manipulación de la base de
          datos. Proceda con precaución.
        </Alert>
        <ExportData />
        <DeleteButton />
      </div>
      <br />
      <Link to={"/platform"}>
        <Button variant="info">Volver</Button>
      </Link>
    </>
  );
};

export default Panel;
