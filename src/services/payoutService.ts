import { db, isFirebaseConfigured } from '@/lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  Timestamp,
  onSnapshot,
} from 'firebase/firestore';
import { z } from 'zod';

export const PayoutFormSchema = z.object({
  description: z.string().min(2, 'Description must be at least 2 characters.'),
  amount: z.coerce.number().positive('Amount must be a positive number.'),
  payoutDate: z.date({
    required_error: 'A date is required.',
  }),
});

const PayoutSchema = PayoutFormSchema.extend({ 
    id: z.string(),
});

export type PayoutData = z.infer<typeof PayoutFormSchema>;
export type Payout = z.infer<typeof PayoutSchema>;

const fromFirestore = (doc: any): Payout => {
  const data = doc.data();
  return {
    id: doc.id,
    description: data.description,
    amount: data.amount,
    payoutDate: data.payoutDate?.toDate() || new Date(),
  };
};

export const subscribeToPayouts = (
  callback: (payouts: Payout[]) => void,
  onError: (error: Error) => void
) => {
  if (!isFirebaseConfigured) {
    const now = new Date();
    const mockPayouts: Payout[] = [
        { id: 'mock-payout-1', description: 'Office Supplies (Sample)', amount: 150.75, payoutDate: new Date(new Date().setDate(now.getDate() - 2)) },
        { id: 'mock-payout-2', description: 'Marketing Campaign (Sample)', amount: 500.00, payoutDate: new Date(new Date().setDate(now.getDate() - 1)) },
    ].sort((a,b) => b.payoutDate.getTime() - a.payoutDate.getTime());
    callback(mockPayouts);
    return () => {}; // Return an empty unsubscribe function
  }

  const payoutsCollection = collection(db, 'payouts');
  const q = query(payoutsCollection, orderBy('payoutDate', 'desc'));
  
  const unsubscribe = onSnapshot(q, 
    (querySnapshot) => {
      const payouts = querySnapshot.docs.map(fromFirestore);
      callback(payouts);
    },
    (error) => {
      console.error("Error subscribing to payouts:", error);
      onError(error);
    }
  );

  return unsubscribe;
};

export const addPayout = async (payoutData: PayoutData): Promise<string> => {
    if (!isFirebaseConfigured) {
      throw new Error("Firebase is not configured.");
    }
    const payoutsCollection = collection(db, 'payouts');
    const docRef = await addDoc(payoutsCollection, {
        ...payoutData,
        payoutDate: Timestamp.fromDate(payoutData.payoutDate),
    });
    return docRef.id;
};

export const updatePayout = async (id: string, payoutData: Partial<PayoutData>): Promise<void> => {
    if (!isFirebaseConfigured) {
      throw new Error("Firebase is not configured.");
    }
    const payoutDoc = doc(db, 'payouts', id);
    const dataToUpdate: any = { ...payoutData };
    if (payoutData.payoutDate) {
      dataToUpdate.payoutDate = Timestamp.fromDate(payoutData.payoutDate);
    }
    await updateDoc(payoutDoc, dataToUpdate);
};

export const deletePayout = async (id: string): Promise<void> => {
    if (!isFirebaseConfigured) {
        throw new Error("Firebase is not configured.");
    }
    const payoutDoc = doc(db, 'payouts', id);
    await deleteDoc(payoutDoc);
};
