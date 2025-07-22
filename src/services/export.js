import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import { getDbData } from "./db";

export const exportToExcel = (data, filename) => {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, filename);
};
export const exportRankingDataToPDF = (score) => {
  const doc = new jsPDF();
  const regex = / - Aplica a/g;
  let text = "";

  const maxScoresByCategory = score.map((categoryObj) => {
    const maxScoreObj = categoryObj.score.reduce((maxObj, currentObj) => {
      return currentObj.value > maxObj.value ? currentObj : maxObj;
    }, categoryObj.score[0]);
    return { category: categoryObj.category, maxScore: maxScoreObj };
  });

  const fontStyle = {
    fontSize: 12,
    font: "helvetica",
    fontStyle: "normal",
  };

  maxScoresByCategory.forEach((categoryObj, index) => {
    if (index !== 0) {
      doc.text("", 10, 20 + index * 30); // Espacio entre categorías
    }

    doc.setFontSize(12);
    doc.setFont(undefined, "bold");

    if (regex.test(categoryObj.category)) {
      const splitText = categoryObj.category.split("-");
      text = `Categoría: ${splitText[0]}`;
    } else {
      text = `Categoría: ${categoryObj.category}`;
    }

    const winnerName = categoryObj.maxScore.name;
    if (winnerName.length > 80) {
      const winnerNameLines = doc.splitTextToSize(winnerName, 190); // Adjust width as needed

      const winnerNameY = 35 + index * 30;
      doc.text(text, 10, 30 + index * 30);

      doc.setFontSize(12);
      doc.setFont(undefined, "normal");

      doc.text(winnerNameLines, 10, winnerNameY);
      doc.text(
        `Puntaje máximo: ${categoryObj.maxScore.value}`,
        10,
        winnerNameY + 10
      );
    } else {
      doc.text(text, 10, 30 + index * 30);
      doc.setFontSize(12);
      doc.setFont(undefined, "normal");

      doc.text(winnerName, 10, 35 + index * 30);
      doc.text(
        `Puntaje máximo: ${categoryObj.maxScore.value}`,
        10,
        40 + index * 30
      );
    }
  });

  doc.save("puntajes_maximos.pdf");
};

function removeEmojis(texto) {
  // Expresión regular para detectar emoticones
  const regex = /[\uD800-\uDFFF]./g;

  // Remover emoticones
  const textoLimpio = texto.replace(regex, "");

  return textoLimpio;
}

export const exportToPDF = (data, title) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const margin = 5;
  let yPosition = margin;

  data.forEach((item, index) => {
    const nameLines = doc.splitTextToSize(item.name, 190);
    nameLines.forEach((l) => {
      doc.setFontSize(12);
      doc.setFont(undefined, "bold");
      yPosition += index === 0 ? 0 : 5;
      doc.text(l, margin, yPosition);
    });
    yPosition += 10; // Espacio entre nombre y valor

    const value = removeEmojis(item.value);
    const valueLines = doc.splitTextToSize(value, 190); // Separar el valor en líneas si es necesario

    // Opción para ajustar el manejo de texto largo
    if (valueLines.length > 3) {
      // Si hay más de 3 líneas, podemos agregar un salto de página
      // Agregar lógica para manejar textos largos
      valueLines.forEach((line, index) => {
        doc.setFontSize(12);
        doc.setFont(undefined, "normal");
        doc.text(line, margin, yPosition);
        yPosition += 5;

        // Salto de página si el texto es largo
        if (
          index === 2 &&
          yPosition + 15 > doc.internal.pageSize.height - margin
        ) {
          doc.addPage();
          yPosition = margin;
        }
      });
    } else {
      valueLines.forEach((line) => {
        doc.setFontSize(12);
        doc.setFont(undefined, "normal");
        doc.text(line, margin, yPosition);
        yPosition += 5;
      });
    }

    if (item.value === "") {
      doc.setFontSize(12);
      doc.setFont(undefined, "normal");
      doc.text("Falta Completar", margin, yPosition);
      yPosition += 5;
    }

    yPosition += 10; // Espacio después del valor

    // Ajustar la lógica del salto de página
    if (yPosition + 15 > doc.internal.pageSize.height - margin) {
      doc.addPage();
      yPosition = margin; // Reiniciar la posición en la nueva página
    }
  });

  doc.save(`detalle ${title}.pdf`);
};

export const buildExport = async (name) => {
  const dbData = await getDbData(name);

  return buildExportByCategory(name, dbData);
};

const sortScoreKeys = (score) =>
  Object.keys(score).sort((a, b) => a.localeCompare(b));

const buildExportByCategory = (name, data) => {
  let toExport = null;

  switch (name) {
    case "formulario_evaluacion":
      toExport = buildFormulario(data);
      break;
    case "sostenibilidad":
      toExport = buildSostenibilidad(data);
      break;
    case "innovacion":
      toExport = buildInnovacion(data);
      break;
    case "integrado":
      toExport = buildIntegrado(data);
      break;
    case "people":
      toExport = buildPeople(data);
      break;
  }

  return toExport;
};

const buildPeople = (data) => {
  const dataToExport = []; //Iniciar array vacio
  data.forEach((entry) => {
    const categorias = entry.categories;

    const entryToExport = {
      Nombre: entry.name,
      Email: entry.email,
      Rol: entry.role === 1 ? "Juez" : "Auditor",
      Categorias: categorias.length > 0 ? categorias.join(", ") : "n/a",
    };

    dataToExport.push(entryToExport);
  });
  return dataToExport;
};

const buildFormulario = (data) => {
  const dataToExport = []; // Iniciar array vacio
  data.forEach((entry) => {
    //Recorrer la info obtenida de la BD
    const personaEmpresa = entry.personaEmpresaOrganizacion.split("-"); // Separar el representante de la empresa
    const puntajes = entry.puntajes; //Obtener los puntajes cargados por el juez

    // Armar la estructura de la informacion para exportar (Columnas excel)
    const entryToExport = {
      Nombre: personaEmpresa[0].trim(),
      "Empresa/organizacion": personaEmpresa[1].trim(),
      Juez: entry.juez,
      Categoria: entry.categoria,
      Iniciativa: entry.iniciativa,
      Justificacion: entry.premioJustificacion,
      "Mención CC": entry.mencionCambioClimatico || "n/a",
      "Puntaje CC": entry.puntajeCambioClimatico || "n/a",
      "Mención diversidad": entry.mencionDiversidad || "n/a",
      "Puntaje diversidad": entry.puntajeDiversidad || "n/a",
    };

    // Iterar a través de las propiedades de puntajes y agregarlas como preguntas genéricas
    sortScoreKeys(puntajes).forEach((key) => {
      entryToExport[key] = puntajes[key];
    });
    // Agregar el puntaje total de la evaluacion y los comentarios, si los hay
    entryToExport["Total"] = entry.puntajeTotal;
    entryToExport["Comentarios"] = entry.comentarios || "n/a";

    //Una vez la informacion de cada elemento se preparo, esta se carga a la info para exportar
    dataToExport.push(entryToExport);
  });
  return dataToExport;
};

const buildSostenibilidad = (data) => {
  const dataToExport = [];

  data.forEach((entry) => {
    const personaEmpresa = entry.personaEmpresaOrganizacion.split("-");
    const puntajes = entry.puntajes;

    const entryToExport = {
      Nombre: personaEmpresa[0].trim(),
      "Empresa/organización": personaEmpresa[1].trim(),
      Juez: entry.juez,
      Categoria: entry.categoria,
      Reporte: entry.nombreAnioReporte,
    };

    // Iterar a través del orden de columnas y agregarlas al objeto
    sortScoreKeys(puntajes).forEach((key) => {
      entryToExport[key] = puntajes[key];
    });

    entryToExport["Total"] = entry.puntajeTotal;
    entryToExport["Comentarios"] = entry.comentarios || "n/a";

    dataToExport.push(entryToExport);
  });

  return dataToExport;
};
const buildInnovacion = (data) => {
  const dataToExport = [];
  data.forEach((entry) => {
    const personaEmpresa = entry.personaEmpresaOrganizacion.split("-");

    const entryToExport = {
      Nombre: personaEmpresa[0].trim(),
      "Empresa/organización": personaEmpresa[1].trim(),
      Juez: entry.juez,
      Categoria: entry.categoria,
      Reporte: entry.nombreAnioReporte,
      Innovacion: entry.innovacionLograda,
      "Tipo de innovación": entry.tipoInnovacion,
      Puntaje: entry.puntajeTotal,
      Comentarios: entry.comentarios || "n/a",
    };

    dataToExport.push(entryToExport);
  });

  return dataToExport;
};
const buildIntegrado = (data) => {
  const dataToExport = [];
  data.forEach((entry) => {
    const personaEmpresa = entry.personaEmpresaOrganizacion.split("-");
    const puntajes = entry.puntajes;

    const entryToExport = {
      Nombre: personaEmpresa[0].trim(),
      "Empresa/organización": personaEmpresa[1].trim(),
      Juez: entry.juez,
      Categoria: entry.categoria,
      Reporte: entry.nombreAnioReporte,
    };

    // Iterar a través de las propiedades de puntajes y agregarlas como preguntas genéricas

    sortScoreKeys(puntajes).forEach((key) => {
      entryToExport[key] = puntajes[key];
    });

    entryToExport["Total"] = entry.puntajeTotal;
    entryToExport["Comentarios"] = entry.comentarios || "n/a";

    dataToExport.push(entryToExport);
  });

  return dataToExport;
};
