import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence, CACHE_SIZE_UNLIMITED } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDlD0WT_XMmXFEdQOrAZACeVvvSyKSktas",
  authDomain: "bizbuddy-ai-h7mck.firebaseapp.com",
  projectId: "bizbuddy-ai-h7mck",
  storageBucket: "bizbuddy-ai-h7mck.firebasestorage.app",
  messagingSenderId: "844734083377",
  appId: "1:844734083377:web:4699f81ff27837095c8010",
};

export const isFirebaseConfigured = !!firebaseConfig.projectId;

let app: any;
let auth: any;
let db: any;


if (isFirebaseConfigured) {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  
  if (typeof window !== 'undefined') {
    try {
      enableIndexedDbPersistence(db, { cacheSizeBytes: CACHE_SIZE_UNLIMITED });
    } catch (err: any) {
        if (err.code == 'failed-precondition') {
          console.warn('Firebase persistence failed: multiple tabs open.');
        } else if (err.code == 'unimplemented') {
          console.warn('Firebase persistence not available in this browser.');
        }
    }
  }
} else {
    console.warn("Firebase configuration is missing. The app will run in a non-persistent, demo mode. Please add your Firebase project configuration to the .env file to enable data persistence.");
    db = null;
    auth = null;
}

export { db, auth };
