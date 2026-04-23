import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { ClothingItem } from '../types';
import { db } from '../lib/firebase';
import { useAuth } from './useAuth';
import { handleFirestoreError } from '../lib/errorUtils';

export function useWardrobe() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    const q = query(
      collection(db, 'wardrobe'), 
      where('userId', '==', user.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const wardrobeItems: ClothingItem[] = [];
      snapshot.forEach((doc) => {
        wardrobeItems.push({ id: doc.id, ...doc.data() } as ClothingItem);
      });
      // Sort by creation date
      setItems(wardrobeItems.sort((a, b) => b.createdAt - a.createdAt));
    }, (error) => {
      console.error("Error in onSnapshot", error);
    });

    return () => unsubscribe();
  }, [user]);

  const addItem = async (item: Omit<ClothingItem, 'id' | 'createdAt'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'wardrobe'), {
        ...item,
        userId: user.id,
        createdAt: Date.now(),
      });
    } catch (error: any) {
      handleFirestoreError(error, 'create', 'wardrobe');
    }
  };

  const removeItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'wardrobe', id));
    } catch (error: any) {
      handleFirestoreError(error, 'delete', `wardrobe/${id}`);
    }
  };

  const updateItem = async (id: string, updates: Partial<ClothingItem>) => {
    try {
      const itemRef = doc(db, 'wardrobe', id);
      await updateDoc(itemRef, updates as any);
    } catch (error: any) {
      handleFirestoreError(error, 'update', `wardrobe/${id}`);
    }
  };

  const toggleFavorite = (id: string) => {
    const item = items.find(i => i.id === id);
    if (item) {
      updateItem(id, { isFavorite: !item.isFavorite });
    }
  };

  return { items, addItem, removeItem, updateItem, toggleFavorite };
}
