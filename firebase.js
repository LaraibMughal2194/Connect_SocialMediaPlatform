import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDaWMJ0C--2gGbWgc1CpU_ypmXKxjLrGp0",
  authDomain: "connect-social-platform-6ad24.firebaseapp.com",
  projectId: "connect-social-platform-6ad24",
  storageBucket: "connect-social-platform-6ad24.firebasestorage.app",
  messagingSenderId: "370971385360",
  appId: "1:370971385360:web:f2fe1f0808051ec12cf495",
  measurementId: "G-WHJE8E86K9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
