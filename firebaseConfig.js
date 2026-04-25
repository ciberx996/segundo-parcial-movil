import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; // 👈 IMPORTANTE
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBxXbW-vHpL9xxoDDEz3Y2bZU8xorsBSPc",
  authDomain: "juanwaterapp.firebaseapp.com",
  projectId: "juanwaterapp",
  storageBucket: "juanwaterapp.firebasestorage.app",
  messagingSenderId: "913958901820",
  appId: "1:913958901820:web:2eece22a645a375b4b0b39"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app); // 👈 ESTO FALTABA