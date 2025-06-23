import { db, isFirebaseConfigured } from '@/lib/firebase';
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

let mockPayouts: Payout[] = [];

if (!isFirebaseConfigured) {
    const now = new Date();
    mockPayouts = [
        { id: 'mock-payout-1', description: 'Office Supplies (Sample)', amount: 150.75, payoutDate: new Date(new Date().setDate(now.getDate() - 2)) },
        { id: 'mock-payout-2', description: 'Marketing Campaign (Sample)', amount: 500.00, payoutDate: new Date(new Date().setDate(now.getDate() - 1)) },
    ]
}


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
    if (!isFirebaseConfigured) return Promise.resolve([...mockPayouts].sort((a,b) => b.payoutDate.getTime() - a.payoutDate.getTime()));

    try {
        const payoutsCollection = collection(db, 'payouts');
        const q = query(payoutsCollection, orderBy('payoutDate', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(fromFirestore);
    } catch (error) {
        console.error("Firebase Error: Could not get payouts. This is likely a Firestore security rule issue. Falling back to demo data.", error);
        return Promise.resolve([...mockPayouts].sort((a, b) => b.payoutDate.getTime() - a.payoutDate.getTime()));
    }
};

export const addPayout = async (payoutData: PayoutData): Promise<string> => {
    if (!isFirebaseConfigured) {
        const newPayout: Payout = {
            id: new Date().toISOString(),
            ...payoutData,
        };
        mockPayouts.unshift(newPayout);
        return Promise.resolve(newPayout.id);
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
        mockPayouts = mockPayouts.map(p => p.id === id ? { ...p, ...payoutData, id: p.id, payoutDate: p.payoutDate } : p);
        if (payoutData.payoutDate) {
            mockPayouts = mockPayouts.map(p => p.id === id ? { ...p, payoutDate: payoutData.payoutDate! } : p);
        }
        return Promise.resolve();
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
        mockPayouts = mockPayouts.filter(p => p.id !== id);
        return Promise.resolve();
    }
    const payoutDoc = doc(db, 'payouts', id);
    await deleteDoc(payoutDoc);
};
