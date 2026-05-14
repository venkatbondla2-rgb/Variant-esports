// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCMsPAJe6MyLPSdBogP-sVoKsa4oZoFeCQ",
  authDomain: "variant-esports-1750c.firebaseapp.com",
  projectId: "variant-esports-1750c",
  storageBucket: "variant-esports-1750c.firebasestorage.app",
  messagingSenderId: "388367713472",
  appId: "1:388367713472:web:d4bd1aee8c656b4e441925"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth, Firestore, and Storage
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
