import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDuj_nEfZwIYd43kQ2dk68qWYgnbTk3dAI",
  authDomain: "second-stage-premios.firebaseapp.com",
  projectId: "second-stage-premios",
  storageBucket: "second-stage-premios.appspot.com",
  messagingSenderId: "521885999194",
  appId: "1:521885999194:web:5bee543dec527641bc3863",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
