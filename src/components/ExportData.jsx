import { Dropdown, DropdownButton } from "react-bootstrap";
import { buildExport, exportToExcel } from "../services/export";
import { showMessage } from "../assets/js/functions";
import Loading from "./Loading";
import { useState } from "react";

const ExportData = () => {
  const [loading, setLoading] = useState(false);

  const handlerExport = async (e) => {
    try {
      setLoading(true);
      const fileData = await buildExport(e.target.value);
      setLoading(false);

      fileData.length > 0
        ? exportToExcel(fileData, `Datos ${e.target.value}.xlsx`)
        : showMessage("No hay datos para exportar", "info");
    } catch (error) {
      throw error;
    }
  };

  return (
    <>
      <DropdownButton
        variant="success"
        id="dropdown-item-button"
        title="Exportar datos a excel"
        className="mt-3 mb-3"
      >
        <Dropdown.Item
          as="button"
          value={"formulario_evaluacion"}
          onClick={handlerExport}
        >
          Formulario de evaluacion
        </Dropdown.Item>
        <Dropdown.Item
          as="button"
          value={"sostenibilidad"}
          onClick={handlerExport}
        >
          Reporte sostenibilidad
        </Dropdown.Item>
        <Dropdown.Item as="button" value={"integrado"} onClick={handlerExport}>
          Reporte integrado
        </Dropdown.Item>
        <Dropdown.Item as="button" value={"innovacion"} onClick={handlerExport}>
          Innovacion en reporte de sostenibilidad
        </Dropdown.Item>
        <Dropdown.Item as="button" value={"people"} onClick={handlerExport}>
          Jueces/auditores
        </Dropdown.Item>
        {/* <Dropdown.Item as="button" disabled>
          Participantes (Proximamente)
        </Dropdown.Item> */}
      </DropdownButton>

      <Loading show={loading} />
    </>
  );
};

export default ExportData;
