import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { storeData } from "../services/db";
import { hashPassword } from "../services/auth";

export const authContext = createContext();

export const useAuth = () => {
  const context = useContext(authContext);
  if (!context) throw new Error("No auth provider");
  return context;
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.currentUser);

  const signup = async (person) => {
    const personData = await createUserWithEmailAndPassword(
      auth,
      person.email,
      person.password
    );
    const newPerson = {
      code: personData.user.uid,
      name: person.name,
      email: person.email,
      password: hashPassword(person.password, personData.user.uid),
      role: person.rol == "juez" ? 1 : 2,
      categories: person.categories,
      firstLogin: true,
    };
    await updateProfile(personData.user, {
      displayName: person.name,
    });

    await storeData("people", newPerson, newPerson.code);
  };

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = () => signOut(auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe(); // Limpia la suscripción al desmontar el componente
  }, []);

  const changePassword = (newPassword) =>
    updatePassword(auth.currentUser, newPassword);

  // if (user === null) {
  //   return <div>Loading...</div>; // o cualquier otro componente de carga
  // }

  return (
    <authContext.Provider
      value={{
        signup,
        login,
        user,
        logout,
        changePassword,
      }}
    >
      {children}
    </authContext.Provider>
  );
}

export default AuthProvider;
