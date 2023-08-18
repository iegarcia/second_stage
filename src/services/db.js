import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

export const storeData = async (collection, data, alias) => {
  try {
    await setDoc(doc(db, collection, alias), {
      data,
    });
    // return doc;
  } catch (e) {
    throw new Error(e);
  }
};

export const saveScore = async (data) => {
  const score = {
    category: data.categoria,
    name: data.personaEmpresaOrganizacion,
    value: data.puntajeTotal,
  };

  await storeData("puntajes", score, data.personaEmpresaOrganizacion);
};

export const getCategoryScore = async () => {
  const dbData = await getDbData("puntajes");
  const groupedData = {};

  // Recorrer el array original y agrupar los objetos por categoría
  dbData.forEach((obj) => {
    // console.log(obj);
    const { category, value, name } = obj;
    if (!groupedData[category]) {
      groupedData[category] = { category, score: [] };
    }
    groupedData[category].score.push({ value, name });
  });

  // Convertir el objeto agrupado a un array de objetos
  const resultArray = Object.values(groupedData);

  return resultArray;
};

export const getDbData = async (database) => {
  let docs = [];
  const querySnapshot = await getDocs(collection(db, database));
  querySnapshot.forEach((doc) => {
    let { data } = doc.data();
    docs.push(data);
  });

  return docs;
};

export const getDbDataById = async (collection, id) => {
  const docRef = doc(db, collection, id);
  const docSnap = await getDoc(docRef);
  return docSnap.data();
};
export const getAttendeeData = async (collection, id) => {
  let founded = null;
  const attData = await getDbDataById(collection, id);
  if (attData != undefined) {
    const { data } = attData;
    founded = data;
  }
  return founded;
};

export const getUser = () => auth.currentUser;

export const firstLoginComplete = async () => {
  const user = getUser();
  const docRef = doc(db, "people", user.uid);
  const docSnap = await getDoc(docRef);
  const docData = docSnap.data();

  await updateDoc(docRef, {
    data: {
      ...docData.data, // Mantén los datos existentes en data
      firstLogin: false,
    },
  });
};
