import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";
import { deleteUser, signOut, updateEmail } from "firebase/auth";
import { hashPassword, reauthenticateUser } from "./auth";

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
    state: data.state,
    juez: data.juez,
  };

  await storeData(
    "puntajes",
    score,
    `${data.personaEmpresaOrganizacion} - ${data.juez}`
  );
};

export const getCategoryScore = async () => {
  const dbData = await getDbData("puntajes");
  const groupedData = {};

  // Recorrer el array original y agrupar los objetos por categoría y nombre
  dbData.forEach((obj) => {
    const { category, value, name } = obj;
    if (!groupedData[category]) {
      // Si la categoría no existe, crear un objeto para ella
      groupedData[category] = { category, score: {} };
    }
    if (!groupedData[category].score[name]) {
      // Si el nombre no existe, crear un objeto para el
      groupedData[category].score[name] = { totalValue: 0, count: 0 };
    }

    // Preparar valores para promediar, de ser necesario
    groupedData[category].score[name].totalValue += value;
    groupedData[category].score[name].count++;
  });

  // Crear la estructura deseada con el puntaje promedio
  const resultArray = [];
  for (const category in groupedData) {
    const { score } = groupedData[category];
    const scoreArray = Object.entries(score).map(([name, data]) => ({
      value: data.totalValue / data.count,
      name,
    }));

    // Agregar la categoría y el array de puntuaciones al resultado final
    resultArray.push({ category, score: scoreArray });
  }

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

const changeEmail = (newEmail) => updateEmail(auth.currentUser, newEmail);

export const updateUser = async (user, data) => {
  if (user.email != data.email) {
    await reauthenticateUser(data);
    //Cambiar email usando la sesion del usuario a modificar
    await changeEmail(user.email);
    await signOut(auth); //Cerrar sesion del usuario a modificar
  }

  //Guardar informacion actualizada en la BD
  await storeData("people", user, user.code);
};

export const updateUserReviews = async (newReviews) => {
  const user = getUser();
  const docRef = doc(db, "people", user.uid);
  const docSnap = await getDoc(docRef);
  const docData = docSnap.data();

  await updateDoc(docRef, {
    data: {
      ...docData.data, // Mantén los datos existentes en data
      reviews: newReviews,
    },
  });
};

export const deleteStoredUser = async (user) => {
  await reauthenticateUser(user);

  await deleteUser(auth.currentUser);
  await deleteDoc(doc(db, "people", user.code));
};

export const firstLoginComplete = async (newPass) => {
  const user = getUser();
  const pass = hashPassword(newPass, user.uid);
  const docRef = doc(db, "people", user.uid);
  const docSnap = await getDoc(docRef);
  const docData = docSnap.data();

  await updateDoc(docRef, {
    data: {
      ...docData.data, // Mantén los datos existentes en data
      firstLogin: false,
      password: pass,
    },
  });
};

export const deleteDbData = () => {
  const collections = [
    "formulario_evaluacion",
    "innovacion",
    "integrado",
    // "puntajes",
    "sostenibilidad",
  ];

  collections.forEach(async (c) => {
    const querySnapshot = await getDocs(collection(db, c));

    querySnapshot.forEach(async (document) => {
      await deleteDoc(doc(db, c, document.id));
    });
  });
};
