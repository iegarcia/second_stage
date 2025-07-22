import axios from "axios";

export const sendMail = async (data) => {
  // debugger;
  const instance = axios.create({
    baseURL: "https://premiosostenibilidad.com.ar/wp-json/sendemailapi/v1", // Aquí debería ser la URL base, sin el endpoint específico
    timeout: 30000,
  });

  await instance.post("/enviar", data);
};
