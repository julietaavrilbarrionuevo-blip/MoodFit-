import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut, 
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc as fireDoc, 
  getDoc, 
  setDoc, 
  updateDoc,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { User } from '../types';
import { handleFirestoreError } from '../lib/errorUtils';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  login: (email: string, name: string, password?: string) => Promise<void>;
  register: (email: string, name: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Validate connection to Firestore as per critical instructions
    const testConnection = async () => {
      try {
        await getDocFromServer(fireDoc(db, 'test', 'connection'));
        console.log("Firestore connection verified successfully.");
      } catch (error: any) {
        if (error?.message?.includes('the client is offline')) {
          console.error("Firebase is reporting offline mode. Please wait or check your connection.");
        } else {
          console.error("Firestore health check failed:", error?.message || error);
        }
      }
    };
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Sync with Firestore user profile
        const userDocRef = fireDoc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUser({ id: firebaseUser.uid, ...userDoc.data() } as User);
        } else {
          // Create new profile
          const initialUser: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || 'Usuario',
            avatar: firebaseUser.photoURL || undefined,
            preferences: { styles: [], colors: [] }
          };
          await setDoc(userDocRef, initialUser);
          setUser(initialUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error logging in with Google", error);
      throw error;
    }
  };

  const login = async (email: string, name: string, password?: string) => {
    if (!password) throw new Error("La contraseña es requerida");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error logging in", error);
      throw error;
    }
  };

  const register = async (email: string, name: string, password?: string) => {
    if (!password) throw new Error("La contraseña es requerida");
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      // Create profile in Firestore
      const userDocRef = fireDoc(db, 'users', firebaseUser.uid);
      const initialUser: User = {
        id: firebaseUser.uid,
        email: email,
        name: name,
        preferences: { styles: [], colors: [] }
      };
      await setDoc(userDocRef, initialUser);
      setUser(initialUser);
    } catch (error) {
      console.error("Error registering", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error logging out", error);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return;
    try {
      const userDocRef = fireDoc(db, 'users', user.id);
      await updateDoc(userDocRef, updates as any);
      setUser(prev => prev ? { ...prev, ...updates } : null);
    } catch (error: any) {
      handleFirestoreError(error, 'update', `users/${user.id}`);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      loginWithGoogle, 
      login,
      register,
      logout, 
      updateProfile, 
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
