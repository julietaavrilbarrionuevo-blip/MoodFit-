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
import { Outfit } from '../types';
import { db } from '../lib/firebase';
import { useAuth } from './useAuth';
import { handleFirestoreError } from '../lib/errorUtils';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Outfit[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }

    const q = query(
      collection(db, 'favorites'), 
      where('userId', '==', user.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favoriteOutfits: Outfit[] = [];
      snapshot.forEach((doc) => {
        favoriteOutfits.push({ id: doc.id, ...doc.data() } as Outfit);
      });
      setFavorites(favoriteOutfits.sort((a, b) => b.createdAt - a.createdAt));
    }, (error) => {
      console.error("Error in onSnapshot favorites", error);
    });

    return () => unsubscribe();
  }, [user]);

  const addFavorite = async (outfit: Omit<Outfit, 'id' | 'createdAt' | 'isFavorite'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'favorites'), {
        ...outfit,
        userId: user.id,
        createdAt: Date.now(),
        isFavorite: true
      });
    } catch (error: any) {
      handleFirestoreError(error, 'create', 'favorites');
    }
  };

  const removeFavorite = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'favorites', id));
    } catch (error: any) {
      handleFirestoreError(error, 'delete', `favorites/${id}`);
    }
  };

  return { favorites, addFavorite, removeFavorite };
}
