// lib/firebaseConfig.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD88iU-eDWAl3SoOscL-qmyeBKEllPo_p8",
  authDomain: "wintermicro-2ea15.firebaseapp.com",
  projectId: "wintermicro-2ea15",
  storageBucket: "wintermicro-2ea15.firebasestorage.app",
  messagingSenderId: "267497750054",
  appId: "1:267497750054:web:9a20af903f97b5fa4330e7",
  measurementId: "G-WJ8MM87MPY"
};

// Initialize Firebase (reuse the app if it already exists)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };