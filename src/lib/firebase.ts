'use client';

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyDlD0WT_XMmXFEdQOrAZACeVvvSyKSktas',
  authDomain: 'bizbuddy-ai-h7mck.firebaseapp.com',
  projectId: 'bizbuddy-ai-h7mck',
  storageBucket: 'bizbuddy-ai-h7mck.firebasestorage.app',
  messagingSenderId: '844734083377',
  appId: '1:844734083377:web:4699f81ff27837095c8010',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

const isFirebaseConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'your-api-key';

export { app, auth, db, isFirebaseConfigured };
