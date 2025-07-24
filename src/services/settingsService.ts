
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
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
    if (!isFirebaseConfigured) return null;
    return doc(db, 'app-settings', 'companyDetails');
}

export const saveSettings = async (settingsData: SettingsData): Promise<void> => {
  const docRef = settingsDocRef();
  if (!docRef) {
    console.warn('Firebase not configured, settings not saved.');
    return;
  }
  await setDoc(docRef, settingsData, { merge: true });
};

export const getSettings = async (): Promise<SettingsData | null> => {
  const docRef = settingsDocRef();
  if (!docRef) {
    console.warn('Firebase not configured, cannot get settings.');
    // Return default/empty data for demo mode
    return {
        companyName: 'AHOBILESHWARA FOOD PRODUCTS',
        addressLine1: 'Periyapalayam',
        addressLine2: 'Enambakkam rd,',
        city: 'Chennai',
        zipCode: '601102.',
        gstin: 'YOUR_GSTIN_HERE'
    };
  }
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as SettingsData;
  }
  return null;
};
