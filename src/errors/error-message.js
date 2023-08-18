export function errorMessage(code) {
  let message = "";
  switch (code) {
    case "auth/invalid-email":
    case "auth/wrong-password":
      message = "Usuario o clave incorrecta";
      break;
    case "auth/wrong-password":
      message = "Wrong user or password";
      break;
    case "auth/user-not-found":
      message = "Usuario no existe";
      break;
    case "auth/email-already-in-use":
      message = "Email ya registrado. Proba iniciar sesión!";
      break;
    case "auth/weak-password":
      message = "La contraseña debe tener por lo menos 6 caracteres";
      break;
    default:
      message = "Oops! Algo salio mal. Proba mas tarde.";
      break;
  }
  return message;
}
