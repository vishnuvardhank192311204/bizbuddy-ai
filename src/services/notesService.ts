'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  Timestamp,
  onSnapshot,
} from 'firebase/firestore';
import { z } from 'zod';

export const NoteFormSchema = z.object({
  content: z.string().min(10, 'Note must be at least 10 characters.'),
  customerName: z.string().min(1, "Customer name is required."),
  customerPhone: z.string().min(1, "Customer phone is required."),
});

const NoteSchema = z.object({
  id: z.string(),
  content: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  createdAt: z.date(),
});

export type NoteData = z.infer<typeof NoteFormSchema>;
export type Note = z.infer<typeof NoteSchema>;

const fromFirestore = (doc: any): Note => {
  const data = doc.data();
  return {
    id: doc.id,
    content: data.content,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
};

export const subscribeToNotes = (
  callback: (notes: Note[]) => void,
  onError: (error: Error) => void
) => {
  const notesCollection = collection(db, 'personal-notes');
  const q = query(notesCollection, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const notes = querySnapshot.docs.map(fromFirestore);
      callback(notes);
    },
    (error) => {
      console.error('Error subscribing to notes:', error);
      onError(error);
    }
  );

  return unsubscribe;
};

export const addNote = async (noteData: NoteData): Promise<string> => {
  const notesCollection = collection(db, 'personal-notes');
  const docRef = await addDoc(notesCollection, {
    ...noteData,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const deleteNote = async (id: string): Promise<void> => {
  const noteDoc = doc(db, 'personal-notes', id);
  await deleteDoc(noteDoc);
};
