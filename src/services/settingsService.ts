'use client';

import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { z } from 'zod';

export const SettingsFormSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters.'),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  zipCode: z.string().optional(),
  gstin: z.string().optional(),
});

export type SettingsData = z.infer<typeof SettingsFormSchema>;

const settingsDocRef = () => {
    return doc(db, 'app-settings', 'companyDetails');
}

export const saveSettings = async (settingsData: SettingsData): Promise<void> => {
  const docRef = settingsDocRef();
  await setDoc(docRef, settingsData, { merge: true });
};

export const getSettings = async (): Promise<SettingsData | null> => {
  const docRef = settingsDocRef();
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as SettingsData;
  }
  return null;
};
