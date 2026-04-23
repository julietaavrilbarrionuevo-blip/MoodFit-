export type ClothingType = 'Superior' | 'Inferior' | 'Calzado' | 'Accesorio' | 'Abrigo';

export interface ClothingItem {
  id: string;
  name: string;
  type: ClothingType;
  color: string;
  hexColor?: string;
  style: string[];
  season: string[];
  imageUrl?: string;
  createdAt: number;
  isFavorite?: boolean;
}

export interface Outfit {
  id: string;
  items: ClothingItem[];
  explanation: string;
  suggestions: string[];
  occasion: string;
  weather: string;
  mood?: string;
  createdAt: number;
  isFavorite: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // For simulation
  bio?: string;
  avatar?: string;
  preferences?: {
    styles: string[];
    colors: string[];
  };
}

export interface DailyOutfit {
  date: string; // YYYY-MM-DD
  outfit: Outfit;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
