// DataContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import { filterByForm, getData, getInscriptionsData } from "../services/api";

// Crea el contexto
const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("No data provider");
  return context;
};

// Crea el componente proveedor que envuelve toda la aplicación
function DataProvider({ children }) {
  const [data, setData] = useState([]);
  const [integrado, setIntegrado] = useState([]);
  const [sostenibilidad, setSostenibilidad] = useState([]);
  const [innovacion, setInnovacion] = useState([]);

  const getAttendees = async () => {
    const inscriptions = await getData();
    const filterInscriptions = await getInscriptionsData();
    const filterSostenibilidad = filterByForm(inscriptions, "3458");
    const filterIntegrado = filterByForm(inscriptions, "3491");
    const filterInnovacion = filterByForm(inscriptions, "2784");

    setData(filterInscriptions);
    setSostenibilidad(filterSostenibilidad);
    setInnovacion(filterInnovacion);
    setIntegrado(filterIntegrado);
  };

  useEffect(() => {
    getAttendees();
  }, []);

  return (
    <DataContext.Provider
      value={{ data, integrado, sostenibilidad, innovacion }}
    >
      {children}
    </DataContext.Provider>
  );
}

export default DataProvider;
