import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  setDoc
} from 'firebase/firestore';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import { Transaction, FarmSettings } from './types';
import { INITIAL_DEMO_TRANSACTIONS } from './constants/categories';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore & Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Configure Firestore with database ID from config
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Authentication Functions
export const signInWithGoogle = async (): Promise<User | null> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error('Google Sign-in error:', error);
    // In iframe or restricted environments, provide helpful feedback
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/popup-closed-by-user') {
      throw new Error('กรุณาอนุญาตป๊อปอัปเพื่อเข้าสู่ระบบด้วย Google');
    }
    throw error;
  }
};

export const logOut = async () => {
  return signOut(auth);
};

export const subscribeToAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Firestore Transactions API
const TRANSACTIONS_COLLECTION = 'transactions';
const SETTINGS_COLLECTION = 'settings';

export const subscribeToTransactions = (
  callback: (transactions: Transaction[]) => void,
  onError?: (error: Error) => void
) => {
  const q = query(collection(db, TRANSACTIONS_COLLECTION), orderBy('date', 'desc'));
  
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Transaction[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          type: data.type || 'expense',
          amount: Number(data.amount) || 0,
          date: data.date || new Date().toISOString().split('T')[0],
          category: data.category || 'other_expense',
          categoryName: data.categoryName || '',
          note: data.note || '',
          createdAt: data.createdAt || new Date().toISOString(),
          userId: data.userId || '',
          userEmail: data.userEmail || '',
          userName: data.userName || '',
          supplierOrCustomer: data.supplierOrCustomer || ''
        });
      });
      callback(list);
    },
    (error) => {
      console.warn('Firestore subscription notice (using local mirror fallback):', error);
      if (onError) onError(error);
    }
  );
};

export const addTransactionToDb = async (
  item: Omit<Transaction, 'id' | 'createdAt'> & { createdAt?: string },
  user?: User | null
): Promise<string> => {
  const newRecord = {
    ...item,
    createdAt: item.createdAt || new Date().toISOString(),
    userId: user?.uid || 'anonymous',
    userEmail: user?.email || '',
    userName: user?.displayName || 'ผู้ดูแลระบบ'
  };

  const docRef = await addDoc(collection(db, TRANSACTIONS_COLLECTION), newRecord);
  return docRef.id;
};

export const updateTransactionInDb = async (
  id: string,
  data: Partial<Transaction>
): Promise<void> => {
  const docRef = doc(db, TRANSACTIONS_COLLECTION, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString()
  });
};

export const deleteTransactionFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, TRANSACTIONS_COLLECTION, id);
  await deleteDoc(docRef);
};

// Seed sample farm transactions if collection is empty
export const seedSampleDataIfEmpty = async (user?: User | null) => {
  try {
    const existing = await getDocs(collection(db, TRANSACTIONS_COLLECTION));
    if (existing.empty) {
      console.log('Seeding initial farm transactions into Firebase Kaikai-Server...');
      for (const demo of INITIAL_DEMO_TRANSACTIONS) {
        await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
          ...demo,
          createdAt: new Date().toISOString(),
          userId: user?.uid || 'system_seed',
          userEmail: user?.email || 'kantana.han24@gmail.com',
          userName: user?.displayName || 'ผู้ดูแลระบบ'
        });
      }
    }
  } catch (err) {
    console.warn('Seed data skip:', err);
  }
};

// Settings (Savings goal, Farm info)
export const subscribeToSettings = (
  callback: (settings: FarmSettings) => void
) => {
  const docRef = doc(db, SETTINGS_COLLECTION, 'general');
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      callback({
        id: docSnap.id,
        farmName: data.farmName || 'บริษัท ไก่นำโชค จำกัด',
        monthlySavingsGoal: data.monthlySavingsGoal ?? 50000,
        updatedAt: data.updatedAt
      });
    } else {
      callback({
        farmName: 'บริษัท ไก่นำโชค จำกัด',
        monthlySavingsGoal: 50000
      });
    }
  });
};

export const updateFarmSettings = async (settings: Partial<FarmSettings>) => {
  const docRef = doc(db, SETTINGS_COLLECTION, 'general');
  await setDoc(
    docRef,
    {
      ...settings,
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );
};
