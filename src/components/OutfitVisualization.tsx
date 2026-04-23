import React from 'react';
import { motion } from 'motion/react';
import { ClothingItem } from '../types';
import { cn } from '../lib/utils';

interface OutfitVisualizationProps {
  items: ClothingItem[];
  className?: string;
}

export function OutfitVisualization({ items, className }: OutfitVisualizationProps) {
  // Sort items by type to place them logically
  const superior = items.find(i => i.type === 'Superior');
  const inferior = items.find(i => i.type === 'Inferior');
  const calzado = items.find(i => i.type === 'Calzado');
  const abrigo = items.find(i => i.type === 'Abrigo');
  const accesorios = items.filter(i => i.type === 'Accesorio');

  const renderImage = (item: ClothingItem | undefined, fallbackIcon: string, className?: string) => {
    if (!item) return null;
    return (
      <div className={cn("w-full h-full flex items-center justify-center", className)}>
        {item.imageUrl ? (
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-contain drop-shadow-xl"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="text-4xl filter grayscale opacity-30 select-none">
            {fallbackIcon}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("relative w-full aspect-[3/4] bg-brand-bg rounded-2xl overflow-hidden border border-brand-border p-6 flex flex-col items-center justify-between", className)}>
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-lavender rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-pink rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full h-full flex flex-col items-center gap-4">
        {/* Top layer: Abrigo or Superior */}
        <div className="flex justify-center items-center w-full h-[40%] relative">
          {abrigo && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute z-20 w-[70%] h-full"
            >
              {renderImage(abrigo, '🧥')}
            </motion.div>
          )}
          {superior && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn("w-[60%] h-full", abrigo ? "opacity-60 scale-90 translate-y-2" : "z-10")}
            >
              {renderImage(superior, '👕')}
            </motion.div>
          )}
        </div>

        {/* Middle layer: Inferior */}
        <div className="flex justify-center items-center w-full h-[40%]">
          {inferior && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-[65%] h-full z-10"
            >
              {renderImage(inferior, '👖')}
            </motion.div>
          )}
        </div>

        {/* Bottom layer: Calzado & Accesorios */}
        <div className="flex justify-between items-end w-full h-[20%] px-4">
          <div className="flex -space-x-4">
            {accesorios.slice(0, 2).map((acc, idx) => (
              <motion.div 
                key={acc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="w-16 h-16 bg-white/80 dark:bg-brand-sidebar/80 backdrop-blur-sm rounded-full p-2 border border-brand-border shadow-sm flex items-center justify-center overflow-hidden"
              >
                {acc.imageUrl ? (
                  <img 
                    src={acc.imageUrl} 
                    alt={acc.name} 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-xl opacity-30">✨</span>
                )}
              </motion.div>
            ))}
          </div>
          
          {calzado && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="w-[40%] h-full"
            >
              {renderImage(calzado, '👞')}
            </motion.div>
          )}
        </div>
      </div>

      {/* Brand watermark */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-brand-deep-lavender/30 uppercase tracking-[4px]">
        MoodFit Style
      </div>
    </div>
  );
}
