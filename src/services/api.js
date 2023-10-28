import axios from "axios";

/*
2768 - inscripción
3491 - Reporte integrado
3458 - Reporte sostenibilidad
2939 - PRESENTACIÓN INICIATIVA: GRANDES EMPRESAS – SECTOR PÚBLICO – PROYECTOS MIXTOS
2899 - 	PRESENTACIÓN INICIATIVA: PYMES – MICROEMPRENDIMIENTOS – ONGs
2764 - Innovación en Reporte de Sostenibilidad (uso obligatorio)
*/

const url = "https://premiosostenibilidad.com.ar/wp-json/mo/v1";

export const getData = async () => {
  const instance = axios.create({
    baseURL: url, // Aca va la URL base, sin el endpoint específico
    timeout: 30000,
  });
  try {
    const response = await instance.get(`/enrolled`);

    return response.data;
  } catch (error) {
    console.log(error.code);
    return null;
  }
};

export const getDataById = async (id) => {
  const instance = axios.create({
    baseURL: url,
    timeout: 30000,
  });

  try {
    const response = await instance.get(`/enrolledById/${id}`);

    const attendee = [];
    const parsedJson = JSON.parse(response.data[0].fields);

    for (const key in parsedJson) {
      if (!isNaN(parseInt(key))) {
        attendee.push({
          name: parsedJson[key].name,
          value: parsedJson[key].value,
        });
      } else {
        attendee.push({
          name: key,
          value: parsedJson[key],
        });
      }
    }

    return attendee;
  } catch (error) {
    console.log(error.code);
    return null;
  }
};

export const getInscriptionsData = async () => {
  let cleanedData = null;
  const data = await getData();

  if (data != undefined) {
    const inscriptions = data.filter((d) => d.form_id === "2768");
    cleanedData = cleanData(inscriptions);
    cleanedData.sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();

      if (nameA < nameB) {
        return -1;
      }
      if (nameA > nameB) {
        return 1;
      }
      return 0;
    });
  }
  return cleanedData;
};

export const filterByForm = (data, formId) => {
  let formData = null;
  if (data != undefined) {
    formData = data.filter((d) => d.form_id === formId);
  }

  return formData;
};

export const getSecondForm = async (category, email) => {
  const userData = await getData();

  const filter = userData.filter((obj) => {
    const fieldsObj = JSON.parse(obj.fields);
    const fieldsString = JSON.stringify(fieldsObj);

    // Buscar la aparición del correo electrónico en el string y si esta coincide con la categoria
    if (
      fieldsString.indexOf(email) !== -1 &&
      fieldsString.indexOf(category) !== -1
    ) {
      return true;
    }

    return false;
  });
  //Omitir los formularios de inscripcion
  return filter.filter((d) => d.form_id !== "2768" && d.status != "partial");
};

export const assessmentAvailable = async (emails) => {
  const data = await getData();
  const results = {}; // Objeto para almacenar los resultados

  //Iterar array mails
  emails.forEach((e) => {
    let emailExists = false;
    //Iterar datos obtenidos
    data.forEach((obj) => {
      //Diferente a formulario de inscripcion
      if (obj.form_id !== "2768") {
        const fieldsObj = JSON.parse(obj.fields); //Formatear
        const fieldsString = JSON.stringify(fieldsObj); //Convertir a string
        // console.log(fieldsString);
        if (
          fieldsString.indexOf(e.email) !== -1 &&
          fieldsString.indexOf(e.category) !== -1
        ) {
          //Ubicar mail dentro del string
          emailExists = true; //Si lo encontro cambiar la bandera
        }
      }
    });
    results[`${e.email}-${e.category}`] = emailExists; // Almacena el resultado en el objeto de resultados, usando los emails junto con su categoría como claves
  });

  return results; // Devuelve el objeto de resultados
};

export const getDataByCategory = (data, userCategories) => {
  let filteredData = null;

  if (data != undefined) {
    filteredData = data.filter((i) => userCategories.includes(i.category));
  }

  return filteredData;
};

const cleanData = (data) => {
  const cleanedData = [];
  data.forEach((d) => {
    let { nombre, email, empresa, categoría, iniciativa } = getSpecificData(
      JSON.parse(d.fields)
    );
    cleanedData.push({
      entry_id: d.entry_id,
      name: nombre,
      email: email,
      category: categoría,
      business: empresa,
      initiative: iniciativa,
    });
  });
  return cleanedData;
};

function getSpecificData(jsonData) {
  let empresa = "";
  let categoría = "";
  let nombre = "";
  let iniciativa = "";
  let email = "";

  for (const key in jsonData) {
    if (!isNaN(parseInt(key))) {
      const item = jsonData[key];
      if (item.name === "Empresa / Organización") {
        empresa = item.value;
      } else if (
        item.name ===
        "CATEGORÍA A POSTULAR (seleccione solo una opción) Organización Innovadora, de cualquier ámbito y sector"
      ) {
        categoría = item.value;
      } else if (item.name === "Datos Personales") {
        nombre = item.value;
      } else if (item.name === "Nombre de la iniciativa/proyecto/programa") {
        iniciativa = item.value;
      } else if (item.name === "Email") {
        email = item.value;
      }
    } else {
      if (key === "Empresa / Organización") {
        empresa = jsonData[key];
      } else if (
        key ===
        "CATEGORÍA A POSTULAR (seleccione solo una opción) Organización Innovadora, de cualquier ámbito y sector"
      ) {
        categoría = jsonData[key];
      } else if (key === "Datos Personales") {
        nombre = jsonData[key];
      } else if (key === "Nombre de la iniciativa/proyecto/programa") {
        iniciativa = jsonData[key];
      } else if (key === "Email") {
        email = jsonData[key];
      }
    }
  }

  return { nombre, email, empresa, categoría, iniciativa };
}
