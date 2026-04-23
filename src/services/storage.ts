import { ClothingItem, Outfit, User } from '../types';

const STORAGE_KEYS = {
  USER: 'moodfit_user',
  WARDROBE: 'moodfit_wardrobe',
  FAVORITES: 'moodfit_favorites',
  HISTORY: 'moodfit_history',
};



export const storage = {
  getUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  setUser: (user: User | null) => {
    if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.USER);
  },
  getWardrobe: (): ClothingItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.WARDROBE);
    if (!data) return [];
    try {
      const items: ClothingItem[] = JSON.parse(data);
      // Filter out any leftover default items
      return items.filter(i => !i.id.startsWith('def-'));
    } catch {
      return [];
    }
  },
  setWardrobe: (items: ClothingItem[]) => {
    localStorage.setItem(STORAGE_KEYS.WARDROBE, JSON.stringify(items));
  },
  getHistory: (): Outfit[] => {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  },
  setHistory: (outfits: Outfit[]) => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(outfits));
  },
  getFavorites: (): Outfit[] => {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  },
  setFavorites: (outfits: Outfit[]) => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(outfits));
  },
  getDailyOutfit: (): { date: string; outfit: Outfit } | null => {
    const data = localStorage.getItem('moodfit_daily');
    return data ? JSON.parse(data) : null;
  },
  setDailyOutfit: (data: { date: string; outfit: Outfit }) => {
    localStorage.setItem('moodfit_daily', JSON.stringify(data));
  },
};
