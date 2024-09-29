import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import { Container } from "react-bootstrap";

import DataContext from "./context/DataContext";
import AuthProvider from "./context/AuthContext";

import AppNavbar from "./components/AppNabar";

import Home from "./pages/Home";
import Formulario from "./pages/Formulario";
import InscripcionDetalle from "./pages/InscripcionDetalle";

import Login from "./pages/auth/Login";
import ChangePassword from "./pages/auth/ChangePassword";

import Panel from "./pages/admin/Panel";
import RegistroJuecesAuditores from "./pages/admin/RegistroJuecesAuditores";
import RankingCategorias from "./pages/admin/RankingCategorias";

import ReporteSostenibilidad from "./pages/reportes/ReporteSostenibilidad";
import ReporteIntegrado from "./pages/reportes/ReporteIntegrado";
import ReporteInnovacion from "./pages/reportes/ReporteInnovacion";

import Page404 from "./pages/error/Page404";

import { ProtectedRoutes } from "./components/ProtectedRoutes";
import { CheckUser } from "./components/CheckUser";

function App() {
  return (
    <div style={{ backgroundColor: "#a6a1a121", minHeight: "100vh" }}>
      <HashRouter>
        <AuthProvider>
          <AppNavbar />
          <DataContext>
            <Container>
              <Routes>
                <Route
                  path="/signin"
                  element={
                    <CheckUser>
                      <Login />
                    </CheckUser>
                  }
                />

                <Route
                  path="/addJudge"
                  element={
                    <ProtectedRoutes>
                      <RegistroJuecesAuditores />
                    </ProtectedRoutes>
                  }
                />
                <Route
                  path="/changePassword"
                  element={
                    <ProtectedRoutes>
                      <ChangePassword />
                    </ProtectedRoutes>
                  }
                />

                <Route
                  path="/platform"
                  element={
                    <ProtectedRoutes>
                      <Home />
                    </ProtectedRoutes>
                  }
                />
                <Route
                  path="/panel"
                  element={
                    <ProtectedRoutes>
                      <Panel />
                    </ProtectedRoutes>
                  }
                />

                <Route
                  path="/ranking"
                  element={
                    <ProtectedRoutes>
                      <RankingCategorias />
                    </ProtectedRoutes>
                  }
                />

                <Route
                  path="/formulario/:id"
                  element={
                    <ProtectedRoutes>
                      <Formulario />
                    </ProtectedRoutes>
                  }
                />
                <Route
                  path="/item/:id"
                  element={
                    <ProtectedRoutes>
                      <InscripcionDetalle />
                    </ProtectedRoutes>
                  }
                />

                {/* Reportes */}
                <Route
                  path="/sostenibilidad/:id"
                  element={
                    <ProtectedRoutes>
                      <ReporteSostenibilidad />
                    </ProtectedRoutes>
                  }
                />
                <Route
                  path="/innovacion/:id"
                  element={
                    <ProtectedRoutes>
                      <ReporteInnovacion />
                    </ProtectedRoutes>
                  }
                />
                <Route
                  path="/integrado/:id"
                  element={
                    <ProtectedRoutes>
                      <ReporteIntegrado />
                    </ProtectedRoutes>
                  }
                />

                {/* Error */}
                <Route path="/*" element={<Page404 />} />
              </Routes>
            </Container>
          </DataContext>
        </AuthProvider>
      </HashRouter>
    </div>
  );
}

export default App;
