
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  type User,
} from 'firebase/auth';
import { db, isFirebaseConfigured } from '@/lib/firebase'; // Ensure db is initialized

let auth: any;

if (isFirebaseConfigured) {
  auth = getAuth();
}

export const signUpUser = (email: string, password: string): Promise<User> => {
  if (!isFirebaseConfigured || !auth) {
    return Promise.reject(new Error("Firebase is not configured."));
  }
  return createUserWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signInUser = (email: string, password: string): Promise<User> => {
  if (!isFirebaseConfigured || !auth) {
     return Promise.reject(new Error("Firebase is not configured."));
  }
  return signInWithEmailAndPassword(auth, email, password).then(
    (userCredential) => userCredential.user
  );
};

export const signOutUser = (): Promise<void> => {
  if (!isFirebaseConfigured || !auth) {
     return Promise.reject(new Error("Firebase is not configured."));
  }
  return signOut(auth);
};

export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

export const getCurrentUser = (): User | null => {
  if (!isFirebaseConfigured || !auth) {
    return null;
  }
  return auth.currentUser;
};

export const sendPasswordReset = (email: string): Promise<void> => {
  if (!isFirebaseConfigured || !auth) {
    return Promise.reject(new Error("Firebase is not configured."));
  }
  return sendPasswordResetEmail(auth, email);
};

export const updateUserPassword = (newPassword: string): Promise<void> => {
  if (!isFirebaseConfigured || !auth || !auth.currentUser) {
    return Promise.reject(new Error('No user is signed in or Firebase is not configured.'));
  }
  return updatePassword(auth.currentUser, newPassword);
};

