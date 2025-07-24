'use client';

import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  type User,
} from 'firebase/auth';

if (!isFirebaseConfigured) {
  console.log("Firebase is not configured. Authentication services will not work.");
}

export const signUpUser = (email: string, password: string): Promise<User> => {
  if (!auth) throw new Error("Firebase not configured");
  return createUserWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signInUser = (email: string, password: string): Promise<User> => {
  if (!auth) throw new Error("Firebase not configured");
  return signInWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signOutUser = (): Promise<void> => {
  if (!auth) throw new Error("Firebase not configured");
  return signOut(auth);
};

export const onAuthUserChanged = (
  callback: (user: User | null) => void
) => {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

export const sendPasswordReset = (email: string): Promise<void> => {
  if (!auth) throw new Error("Firebase not configured");
  return sendPasswordResetEmail(auth, email);
};

export const changePassword = (newPassword: string): Promise<void> => {
    if (!auth || !auth.currentUser) {
        throw new Error("User not signed in.");
    }
    return updatePassword(auth.currentUser, newPassword);
};
