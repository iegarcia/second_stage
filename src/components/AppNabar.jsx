import { useAuth } from "../context/AuthContext";
import { ADMIN_ROLE } from "../assets/js/functions";
import { Container, Nav, NavDropdown, Navbar } from "react-bootstrap";
import { Link } from "react-router-dom";

const user = JSON.parse(localStorage.getItem("userData"));
// const user = null;

const AppNavbar = () => {
  const { logout } = useAuth();

  const handlerLogout = async () => {
    try {
      await logout();
      localStorage.clear();
      window.location.reload();
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Brand>
          <Link className="text-decoration-none text-dark" to={"/platform"}>
            Premios Sostenibilidad
          </Link>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {user != null ? (
              <>
                {/* {/* <Nav.Link href="#home">Home</Nav.Link> */}

                <NavDropdown
                  title={`Bienvenido ${user.name}!`}
                  id="basic-nav-dropdown"
                >
                  {user.role == ADMIN_ROLE ? (
                    <>
                      <NavDropdown.Item href="#/ranking">
                        Ranking categorias
                      </NavDropdown.Item>
                      <NavDropdown.Item href="#/addJudge">
                        Registrar Jueces/auditores
                      </NavDropdown.Item>
                      <hr />
                      <NavDropdown.Item onClick={handlerLogout}>
                        Salir
                      </NavDropdown.Item>
                    </>
                  ) : (
                    <NavDropdown.Item onClick={handlerLogout}>
                      Salir
                    </NavDropdown.Item>
                  )}
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link href="#/signin">Iniciar sesión</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
