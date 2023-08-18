import { Button } from "react-bootstrap";

const Page404 = () => {
  return (
    <div className="bg-primary text-white d-flex align-items-center justify-content-center">
      <div className="text-center">
        <h2>Creo que la pagina que estas buscando, no la tengo...</h2>
        <h2 style={{ opacity: 0.8 }}>¿Por qué no lo intentamos de nuevo?</h2>
        <br />
        <Button
          className="mb-3"
          variant="light"
          size="xl"
          as="a"
          href="#/platform"
        >
          Ir al inicio
        </Button>
      </div>
    </div>
  );
};

export default Page404;
