import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Button, Form } from "react-bootstrap";
import { firstLoginComplete } from "../../services/db";
import AlertMessage from "../../components/AlertMessage";
import Loading from "../../components/Loading";

const Login = () => {
  const [newData, setNewData] = useState({
    password: "",
    confirmPassword: "",
  });

  document.title = "Cambiar Clave";

  const { changePassword, logout } = useAuth();
  const [error, setError] = useState();
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setNewData({ ...newData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newData.password !== newData.confirmPassword) {
      console.log(newData);
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setLoading(true);
      await changePassword(newData.password);
      await firstLoginComplete();
      setLoading(false);

      await logout();
      localStorage.clear();
      // window.location.href = "#/platform";
      window.location.reload();
    } catch (error) {
      setLoading(false);
      console.log(error);
      // const message = errorMessage(error.code);
      setError(error.message);
    }
  };

  return (
    <div className="login">
      <h2>Cambiar clave</h2>
      <br />
      {error && <AlertMessage color={"danger"} message={error} hide={false} />}
      <AlertMessage
        color={"info"}
        hide={false}
        message={
          "Al cambiar la clave tu sesion se va a cerrar para que inicies con la clave nueva"
        }
      />
      <Form className="d-flex auth-form" onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="formGroupEmail">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            className="mb-2"
            type="password"
            name="password"
            placeholder="******"
            onChange={handleChange}
          />
          <Form.Text>Minimo 8 caracteres de longitud</Form.Text>
        </Form.Group>
        <Form.Group className="mb-3" controlId="formGroupPassword">
          <Form.Label>Confirmar contraseña</Form.Label>
          <Form.Control
            className="mb-2"
            type="password"
            name="confirmPassword"
            placeholder="******"
            onChange={handleChange}
          />
          <Form.Text>Vuelva a escribir la contraseña</Form.Text>
        </Form.Group>
        <Button variant="primary" type="submit">
          Confirmar
        </Button>
      </Form>
      <Loading show={loading} />
      <br />
    </div>
  );
};

export default Login;
