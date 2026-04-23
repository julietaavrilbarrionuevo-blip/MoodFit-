import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Trash2, Calendar, Shirt, Image as ImageIcon } from 'lucide-react';
import { Outfit, ClothingItem } from '../types';
import { cn } from '../lib/utils';
import { useWardrobe } from '../hooks/useWardrobe';
import { useFavorites } from '../hooks/useFavorites';

interface OutfitCardProps {
  key?: React.Key;
  outfit: Outfit;
  onRemove: (id: string) => Promise<void>;
}

function OutfitCard({ outfit, onRemove }: OutfitCardProps) {
  const [showButtons, setShowButtons] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="cute-card group cursor-pointer"
      onClick={() => setShowButtons(!showButtons)}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-2 text-[10px] font-bold text-text-sub uppercase tracking-widest">
          <Calendar size={12} />
          {new Date(outfit.createdAt).toLocaleDateString()}
        </div>
        <button 
          onClick={async (e) => {
            e.stopPropagation();
            await onRemove(outfit.id);
          }}
          className={cn(
            "p-2.5 text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90",
            "lg:opacity-0 lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto",
            showButtons ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          )}
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        {outfit.items.map((item) => (
          <div key={item.id} className="aspect-square rounded-xl bg-brand-bg overflow-hidden border border-brand-border">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xl">
                {item.type === 'Superior' ? '👕' : item.type === 'Inferior' ? '👗' : '👠'}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="tag text-[10px] py-1">{outfit.occasion}</span>
          <span className="tag text-[10px] py-1">{outfit.weather}</span>
          {outfit.mood && <span className="tag text-[10px] py-1">{outfit.mood}</span>}
        </div>
        <p className="text-xs text-text-sub line-clamp-2 italic">
          "{outfit.explanation}"
        </p>
      </div>
    </motion.div>
  );
}

interface FavoriteItemCardProps {
  key?: React.Key;
  item: ClothingItem;
  onToggleFavorite: (id: string) => Promise<void>;
}

function FavoriteItemCard({ item, onToggleFavorite }: FavoriteItemCardProps) {
  const [showButtons, setShowButtons] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="cute-card p-0 overflow-hidden group relative cursor-pointer"
      onClick={() => setShowButtons(!showButtons)}
    >
      <div className="aspect-[4/5] bg-brand-bg relative">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-deep-lavender/20">
            <ImageIcon size={48} />
          </div>
        )}
        <div className={cn(
          "absolute top-2 right-2 transition-opacity duration-200",
          "lg:opacity-0 lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto",
          showButtons ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}>
          <button
            onClick={async (e) => {
              e.stopPropagation();
              await onToggleFavorite(item.id);
            }}
            className="p-2.5 bg-brand-sidebar/90 backdrop-blur-sm text-red-500 rounded-xl hover:bg-red-50 shadow-sm border border-brand-border active:scale-90 transition-transform"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-semibold text-text-main truncate text-sm">{item.name}</h4>
        <div className="flex items-center gap-1.5 mt-1">
          <div 
            className="w-2.5 h-2.5 rounded-full border border-brand-border shadow-sm"
            style={{ backgroundColor: item.hexColor || (item.color ? item.color.toLowerCase() : '#fff') }}
          />
          <p className="text-xs text-text-sub">{item.type} • {item.color}</p>
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {item.style.map(s => (
            <span key={s} className="text-[9px] px-1.5 py-0.5 bg-brand-bg rounded text-text-sub border border-brand-border">
              {s}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function Favorites() {
  const [activeTab, setActiveTab] = useState<'outfits' | 'items'>('outfits');
  const { favorites, removeFavorite } = useFavorites();
  const { items, toggleFavorite } = useWardrobe();

  const favoriteItems = items.filter(i => i.isFavorite);

  const removeFavoriteOutfit = async (id: string) => {
    try {
      await removeFavorite(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      await toggleFavorite(id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-semibold text-text-main flex items-center gap-3">
            Mis Favoritos <Heart className="text-brand-pink fill-brand-pink" />
          </h2>
          <p className="text-text-sub mt-2">Tus combinaciones y prendas preferidas guardadas para siempre.</p>
        </div>
        
        <div className="flex bg-brand-sidebar p-1 rounded-2xl border border-brand-border shadow-sm w-fit">
          <button
            onClick={() => setActiveTab('outfits')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-semibold transition-all",
              activeTab === 'outfits' ? "bg-brand-deep-lavender text-white shadow-md" : "text-text-sub hover:text-brand-deep-lavender"
            )}
          >
            Outfits
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-semibold transition-all",
              activeTab === 'items' ? "bg-brand-deep-lavender text-white shadow-md" : "text-text-sub hover:text-brand-deep-lavender"
            )}
          >
            Prendas
          </button>
        </div>
      </header>

      {activeTab === 'outfits' ? (
        favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {favorites.map((outfit) => (
                <OutfitCard 
                  key={outfit.id} 
                  outfit={outfit} 
                  onRemove={removeFavoriteOutfit} 
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="cute-card flex flex-col items-center justify-center py-24 border-dashed border-2 border-brand-border bg-transparent shadow-none text-center">
            <div className="w-20 h-20 bg-brand-sidebar rounded-full flex items-center justify-center border border-brand-border mb-6">
              <Heart className="text-brand-pink opacity-20" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-text-main mb-2">Aún no tienes outfits favoritos</h3>
            <p className="text-text-sub max-w-xs mx-auto">
              Guarda los outfits que más te gusten en el generador para verlos aquí.
            </p>
          </div>
        )
      ) : (
        favoriteItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            <AnimatePresence mode="popLayout">
              {favoriteItems.map((item) => (
                <FavoriteItemCard 
                  key={item.id} 
                  item={item} 
                  onToggleFavorite={handleToggleFavorite} 
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="cute-card flex flex-col items-center justify-center py-24 border-dashed border-2 border-brand-border bg-transparent shadow-none text-center">
            <div className="w-20 h-20 bg-brand-sidebar rounded-full flex items-center justify-center border border-brand-border mb-6">
              <Shirt className="text-brand-deep-lavender opacity-20" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-text-main mb-2">Aún no tienes prendas favoritas</h3>
            <p className="text-text-sub max-w-xs mx-auto">
              Marca con un corazón tus prendas preferidas en el armario para verlas aquí.
            </p>
          </div>
        )
      )}
    </div>
  );
}
