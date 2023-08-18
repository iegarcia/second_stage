import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { errorMessage } from "../../errors/error-message";
import { Button, Form } from "react-bootstrap";
import { getDbDataById } from "../../services/db";
import AlertMessage from "../../components/AlertMessage";
import Loading from "../../components/Loading";
import { Navigate } from "react-router-dom";

const Login = () => {
  const [user, setUser] = useState({
    email: "",
    password: "",
  });

  document.title = "Iniciar Sesión";

  const { login } = useAuth();
  const [error, setError] = useState();
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setUser({ ...user, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      let newUser = await login(user.email, user.password);
      const { uid } = newUser.user;
      let userLogged = await getDbDataById("people", uid);
      setLoading(false);
      localStorage.setItem("userData", JSON.stringify(userLogged.data));
      window.location.href = "#/platform";
      window.location.reload();
    } catch (error) {
      console.log(error);
      setLoading(false);
      const message = errorMessage(error.code);
      setError(message);
    }
  };

  return (
    <div className="login">
      <h2>Iniciar sesion</h2>
      <br />
      {error && (
        <AlertMessage variant={"danger"} message={error} hide={false} />
      )}
      <Form className="d-flex auth-form" onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="formGroupEmail">
          <Form.Control
            type="email"
            name="email"
            placeholder="cosme-fulanito@gmail.com"
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3" controlId="formGroupPassword">
          <Form.Control
            type="password"
            name="password"
            placeholder="******"
            onChange={handleChange}
          />
        </Form.Group>
        <Button variant="primary" type="submit">
          Ingresar
        </Button>
      </Form>
      <Loading show={loading} />
      <br />
    </div>
  );
};

export default Login;
