import { AES, enc } from "crypto-js";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

export const reauthenticateUser = async (user) => {
  //Recuperar Clave encriptada
  const pass = recoverPass(user.password, user.code);
  //Iniciar sesion con credenciales recuperadas
  await signInWithEmailAndPassword(auth, user.email, pass);
};

export const hashPassword = (pass, key) => {
  return AES.encrypt(pass, key).toString();
};

export const recoverPass = (encryptedPass, key) => {
  const pass = AES.decrypt(encryptedPass, key);
  return pass.toString(enc.Utf8);
};
