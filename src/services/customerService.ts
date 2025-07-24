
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
  where,
  getDocs,
  writeBatch,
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

export const subscribeToCustomers = (
  callback: (customers: Customer[]) => void,
  onError: (error: Error) => void
) => {
  if (!isFirebaseConfigured) {
    callback([]);
    return () => {};
  }

  const customersCollection = collection(db, 'customers');
  const q = query(customersCollection, orderBy('createdAt', 'desc'));
  
  const unsubscribe = onSnapshot(q, 
    (querySnapshot) => {
      const customers = querySnapshot.docs.map(fromFirestore);
      callback(customers);
    },
    (error) => {
      console.error("Error subscribing to customers:", error);
      onError(error);
    }
  );

  return unsubscribe;
};

export const addCustomer = async (customerData: CustomerData): Promise<string> => {
    if (!isFirebaseConfigured) {
      throw new Error("Firebase is not configured.");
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
       throw new Error("Firebase is not configured.");
    }
    const customerDoc = doc(db, 'customers', id);
    await updateDoc(customerDoc, customerData);
};

export const updateCustomerContact = async (
  originalName: string,
  originalPhone: string,
  newName: string,
  newPhone: string
): Promise<void> => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const customersCollection = collection(db, 'customers');
  const q = query(
    customersCollection,
    where('name', '==', originalName),
    where('phone', '==', originalPhone)
  );

  const querySnapshot = await getDocs(q);
  
  if (querySnapshot.empty) {
    console.log("No matching customer transactions found to update.");
    return;
  }

  const batch = writeBatch(db);
  querySnapshot.forEach((doc) => {
    batch.update(doc.ref, { name: newName, phone: newPhone });
  });

  await batch.commit();
};


export const deleteCustomer = async (id: string): Promise<void> => {
    if (!isFirebaseConfigured) {
      throw new Error("Firebase is not configured.");
    }
    const customerDoc = doc(db, 'customers', id);
    await deleteDoc(customerDoc);
};
