
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDlD0WT_XMmXFEdQOrAZACeVvvSyKSktas",
  authDomain: "bizbuddy-ai-h7mck.firebaseapp.com",
  projectId: "bizbuddy-ai-h7mck",
  storageBucket: "bizbuddy-ai-h7mck.firebasestorage.app",
  messagingSenderId: "844734083377",
  appId: "1:844734083377:web:4699f81ff27837095c8010",
};

// Initialize Firebase
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db: Firestore = getFirestore(app);
const auth: Auth = getAuth(app);

export const isFirebaseConfigured = !!firebaseConfig.projectId;

export { db, auth, app };
