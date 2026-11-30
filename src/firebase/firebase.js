import {
  initializeApp,
  getApps,
} from "firebase/app";

import {
  getAuth,
} from "firebase/auth";

import {
  getFirestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Main Firebase App
const app =
  getApps().find((item) => item.name === "[DEFAULT]") ||
  initializeApp(firebaseConfig);

// Separate Firebase App for guest visitors
const visitorApp =
  getApps().find((item) => item.name === "PattaJobsVisitor") ||
  initializeApp(firebaseConfig, "PattaJobsVisitor");

// Main authentication
export const auth = getAuth(app);

// Guest visitor authentication
export const visitorAuth = getAuth(visitorApp);

// Main Firestore database
export const db = getFirestore(app);

export const visitorDb = getFirestore(visitorApp);