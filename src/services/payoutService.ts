import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  Timestamp,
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

const payoutsCollection = collection(db, 'payouts');

const fromFirestore = (doc: any): Payout => {
  const data = doc.data();
  return {
    id: doc.id,
    description: data.description,
    amount: data.amount,
    payoutDate: data.payoutDate?.toDate() || new Date(),
  };
};

export const getPayouts = async (): Promise<Payout[]> => {
  const q = query(payoutsCollection, orderBy('payoutDate', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(fromFirestore);
};

export const addPayout = async (payoutData: PayoutData): Promise<string> => {
    const docRef = await addDoc(payoutsCollection, {
        ...payoutData,
        payoutDate: Timestamp.fromDate(payoutData.payoutDate),
    });
    return docRef.id;
};

export const updatePayout = async (id: string, payoutData: Partial<PayoutData>): Promise<void> => {
  const payoutDoc = doc(db, 'payouts', id);
  const dataToUpdate: any = { ...payoutData };
  if (payoutData.payoutDate) {
    dataToUpdate.payoutDate = Timestamp.fromDate(payoutData.payoutDate);
  }
  await updateDoc(payoutDoc, dataToUpdate);
};

export const deletePayout = async (id: string): Promise<void> => {
  const payoutDoc = doc(db, 'payouts', id);
  await deleteDoc(payoutDoc);
};
