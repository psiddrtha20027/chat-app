import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBWtddcAlBefkfhlZVy1IvUbB7wB_KWhvI",
  authDomain: "chat-app-free-bd324.firebaseapp.com",
  projectId: "chat-app-free-bd324",
  storageBucket: "chat-app-free-bd324.firebasestorage.app",
  messagingSenderId: "901564412652",
  appId: "1:901564412652:web:0864ff1dc9e69d152fabc9",
  measurementId: "G-WBV4M93TTN"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
