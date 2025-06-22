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

export const CustomerFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().min(10, 'Please enter a valid phone number.'),
  bags: z.coerce.number().int().min(0, 'Number of bags must be a positive number.'),
  pricePerBag: z.coerce.number().min(0, 'Price must be a positive number.'),
  totalAmount: z.coerce.number().min(0, 'Total amount must be a positive number.'),
  paid: z.coerce.number().min(0, 'Paid amount must be a positive number.'),
  pending: z.coerce.number().min(0, 'Pending amount must be a positive number.'),
});

const CustomerSchema = CustomerFormSchema.extend({ 
    id: z.string(),
    createdAt: z.date(),
});

export type CustomerData = z.infer<typeof CustomerFormSchema>;
export type Customer = z.infer<typeof CustomerSchema>;

let mockCustomers: Customer[] = [];

if (!isFirebaseConfigured) {
    const now = new Date();
    mockCustomers = [
        { id: 'mock-1', name: 'John Doe (Sample)', phone: '123-456-7890', bags: 5, pricePerBag: 20, totalAmount: 100, paid: 50, pending: 50, createdAt: new Date(new Date().setDate(now.getDate() - 2)) },
        { id: 'mock-2', name: 'Jane Smith (Sample)', phone: '098-765-4321', bags: 10, pricePerBag: 25, totalAmount: 250, paid: 250, pending: 0, createdAt: new Date(new Date().setDate(now.getDate() - 1)) },
    ]
}


const fromFirestore = (doc: any): Customer => {
  const data = doc.data();
  return {
    id: doc.id,
    name: data.name,
    phone: data.phone,
    bags: data.bags,
    pricePerBag: data.pricePerBag,
    totalAmount: data.totalAmount,
    paid: data.paid,
    pending: data.pending,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
};

export const getCustomers = async (): Promise<Customer[]> => {
    if (!isFirebaseConfigured) return Promise.resolve([...mockCustomers].sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()));

    try {
        const customersCollection = collection(db, 'customers');
        const q = query(customersCollection, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(fromFirestore);
    } catch (error) {
        console.error("Firebase Error: Could not get customers. This is likely a Firestore security rule issue. Falling back to demo data.", error);
        return Promise.resolve([...mockCustomers].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
    }
};

export const addCustomer = async (customerData: CustomerData): Promise<string> => {
    if (!isFirebaseConfigured) {
        const newCustomer: Customer = {
            id: new Date().toISOString(),
            ...customerData,
            createdAt: new Date(),
        };
        mockCustomers.unshift(newCustomer);
        return Promise.resolve(newCustomer.id);
    }
    const customersCollection = collection(db, 'customers');
    const docRef = await addDoc(customersCollection, {
        ...customerData,
        createdAt: Timestamp.now(),
    });
    return docRef.id;
};

export const updateCustomer = async (id: string, customerData: Partial<CustomerData>): Promise<void> => {
    if (!isFirebaseConfigured) {
        mockCustomers = mockCustomers.map(c => c.id === id ? { ...c, ...customerData, id: c.id, createdAt: c.createdAt } : c);
        return Promise.resolve();
    }
    const customerDoc = doc(db, 'customers', id);
    await updateDoc(customerDoc, customerData);
};

export const deleteCustomer = async (id: string): Promise<void> => {
    if (!isFirebaseConfigured) {
        mockCustomers = mockCustomers.filter(c => c.id !== id);
        return Promise.resolve();
    }
    const customerDoc = doc(db, 'customers', id);
    await deleteDoc(customerDoc);
};
