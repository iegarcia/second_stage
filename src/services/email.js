import axios from "axios";

export const sendMail = async (data) => {
  const formData = new FormData(data);

  await axios.post("http://premiosostenibilidad.com.ar/envio.php", formData);
};
