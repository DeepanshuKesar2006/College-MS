import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// PASTE YOUR CONFIG HERE (from Step 2)
const firebaseConfig = {
  apiKey: "AIzaSyBuX9NiCT9S6du3SPuFtCubM8Cq0joxHYI",
  authDomain: "collegems-c31f0.firebaseapp.com",
  projectId: "collegems-c31f0",
  storageBucket: "collegems-c31f0.firebasestorage.app",
  messagingSenderId: "512670541000",
  appId: "1:512670541000:web:7901f98c9d5815333c31fd",
  measurementId: "G-XM065ZC1EB"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);