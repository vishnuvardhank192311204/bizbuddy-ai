'use client';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  type User,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export const signUpUser = (email: string, password: string): Promise<User> => {
  return createUserWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signInUser = (email: string, password: string): Promise<User> => {
  return signInWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signOutUser = (): Promise<void> => {
  return signOut(auth);
};

export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  return onAuthStateChanged(auth, callback);
};

export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

export const sendPasswordReset = (email: string): Promise<void> => {
  return sendPasswordResetEmail(auth, email);
};

export const updateUserPassword = (newPassword: string): Promise<void> => {
  if (!auth.currentUser) {
    return Promise.reject(new Error('No user is signed in.'));
  }
  return updatePassword(auth.currentUser, newPassword);
};
