import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence, CACHE_SIZE_UNLIMITED, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDlD0WT_XMmXFEdQOrAZACeVvvSyKSktas",
  authDomain: "bizbuddy-ai-h7mck.firebaseapp.com",
  projectId: "bizbuddy-ai-h7mck",
  storageBucket: "bizbuddy-ai-h7mck.firebasestorage.app",
  messagingSenderId: "844734083377",
  appId: "1:844734083377:web:4699f81ff27837095c8010",
};

export const isFirebaseConfigured = !!firebaseConfig.projectId;

const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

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

export { db, auth };
