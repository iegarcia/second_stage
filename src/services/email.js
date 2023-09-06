import axios from "axios";

export const sendMail = async (data) => {
  const instance = axios.create({
    baseURL: "https://premiosostenibilidad.com.ar", // Aquí debería ser la URL base, sin el endpoint específico
    timeout: 30000,
  });

  await instance.post("/envio.php", data);
};
