import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  orderBy,
  limit
} from 'firebase/firestore';
import { Outfit } from '../types';
import { db } from '../lib/firebase';
import { useAuth } from './useAuth';

export function useHistory() {
  const [history, setHistory] = useState<Outfit[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    const q = query(
      collection(db, 'history'), 
      where('userId', '==', user.id),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const historyOutfits: Outfit[] = [];
      snapshot.forEach((doc) => {
        historyOutfits.push({ id: doc.id, ...doc.data() } as Outfit);
      });
      setHistory(historyOutfits);
    });

    return () => unsubscribe();
  }, [user]);

  const addHistory = async (outfit: Omit<Outfit, 'id' | 'createdAt'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'history'), {
        ...outfit,
        userId: user.id,
        createdAt: Date.now(),
      });
    } catch (error) {
      console.error("Error adding to history", error);
    }
  };

  const clearHistory = async () => {
    // Note: Deleting a collection from client is not recommended, 
    // usually we just delete docs one by one if needed or just leave them.
    console.warn("Clear history from client not fully implemented for Firestore safety");
  };

  return { history, addHistory, clearHistory };
}
