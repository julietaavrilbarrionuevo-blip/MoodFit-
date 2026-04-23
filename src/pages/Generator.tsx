import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CloudSun, MapPin, Smile, Check, Loader2, Heart, RefreshCw, ChevronRight, Shirt } from 'lucide-react';
import { useWardrobe } from '../hooks/useWardrobe';
import { useFavorites } from '../hooks/useFavorites';
import { useHistory } from '../hooks/useHistory';
import { useAuth } from '../hooks/useAuth';
import { geminiService } from '../services/gemini';
import { ClothingItem, Outfit } from '../types';
import { cn } from '../lib/utils';
import { storage } from '../services/storage';
import { OutfitVisualization } from '../components/OutfitVisualization';

const STYLES = ['Casual', 'Formal', 'Deportivo', 'Elegante', 'Streetwear', 'Minimalista', 'Vintage', 'Business casual', 'Fiesta', 'Aesthetic', 'Romántico', 'Urbano', 'Otro'];
const OCCASIONS = ['Salida', 'Cita', 'Escuela', 'Trabajo', 'Evento formal', 'Gimnasio', 'Viaje', 'Otro'];
const WEATHER = ['Calor', 'Frío', 'Templado', 'Lluvia', 'Otro'];
const COMFORT = ['Alta', 'Media', 'Baja'];
const MOODS = ['Feliz', 'Creativa', 'Relajada', 'Productiva', 'Cansada', 'Audaz', 'Misteriosa'];

export function Generator() {
  const { items } = useWardrobe();
  const { addFavorite, favorites, removeFavorite } = useFavorites();
  const { addHistory } = useHistory();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Analizando tu armario...');
  const [result, setResult] = useState<{
    outfit: Outfit;
    items: ClothingItem[];
  } | null>(null);

  const [prefs, setPrefs] = useState({
    styles: [] as string[],
    occasion: 'Salida',
    weather: 'Templado',
    comfort: 'Media',
    mood: '',
    customStyle: '',
    customOccasion: '',
    customWeather: '',
  });

  const handleGenerate = async () => {
    setLoading(true);
    setLoadingMessage('Analizando tu armario...');
    try {
      // Custom timeouts for flair
      const flair1 = setTimeout(() => setLoadingMessage('Consultando tendencias...'), 1500);
      const flair2 = setTimeout(() => setLoadingMessage('Buscando el look ideal...'), 3500);

      const finalPrefs = {
        ...prefs,
        styles: prefs.styles.map(s => s === 'Otro' ? prefs.customStyle : s).filter(Boolean),
        occasion: prefs.occasion === 'Otro' ? prefs.customOccasion : prefs.occasion,
        weather: prefs.weather === 'Otro' ? prefs.customWeather : prefs.weather,
      };

      const aiResponse = await geminiService.generateOutfit(items, finalPrefs);
      
      const realItems = (aiResponse.selectedIds || [])
        .map((id: string) => items.find(i => i.id === id))
        .filter(Boolean) as ClothingItem[];

      const conceptualItems = (aiResponse.conceptualItems || []).map((item: any) => ({
        id: `conceptual-${Math.random()}`,
        name: item.name,
        type: item.type,
        color: item.color,
        style: [item.style],
        season: [],
        imageUrl: `https://loremflickr.com/500/700/fashion,clothing,${item.imageKeyword?.replace(/\s+/g, ',') || item.name.replace(/\s+/g, ',')}`,
        createdAt: Date.now()
      }));

      const selectedItems = [...realItems, ...conceptualItems];

      if (selectedItems.length === 0) {
        throw new Error("No pudimos generar un outfit con las prendas proporcionadas. Intenta con otras preferencias.");
      }

      const newOutfit: Outfit = {
        id: Math.random().toString(36).substr(2, 9),
        items: selectedItems,
        explanation: aiResponse.explanation,
        suggestions: aiResponse.suggestions || [],
        occasion: finalPrefs.occasion,
        weather: finalPrefs.weather,
        mood: finalPrefs.mood,
        createdAt: Date.now(),
        isFavorite: false,
      };

      setResult({ outfit: newOutfit, items: selectedItems });
      
      // Save to history
      await addHistory(newOutfit);

      // Save as daily outfit if not exists for today
      const today = new Date().toISOString().split('T')[0];
      const existingDaily = storage.getDailyOutfit();
      if (!existingDaily || existingDaily.date !== today) {
        storage.setDailyOutfit({ date: today, outfit: newOutfit });
      }
    } catch (error: any) {
      console.error(error);
      const isRateLimit = error?.message?.includes("429") || error?.status === 429 || error?.code === 429;
      if (isRateLimit) {
        throw new Error("El sistema de IA está recibiendo muchas peticiones. Por favor, intenta de nuevo en unos segundos.");
      } else {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const isFavorite = result ? favorites.some(f => 
    f.explanation === result.outfit.explanation && 
    JSON.stringify(f.items.map(i => i.id)) === JSON.stringify(result.items.map(i => i.id))
  ) : false;

  const handleToggleFavorite = async () => {
    if (!result) return;
    
    if (isFavorite) {
      const fav = favorites.find(f => 
        f.explanation === result.outfit.explanation && 
        JSON.stringify(f.items.map(i => i.id)) === JSON.stringify(result.items.map(i => i.id))
      );
      if (fav) await removeFavorite(fav.id);
    } else {
      await addFavorite({
        ...result.outfit,
        items: result.items
      });
    }
  };

  const toggleStyle = (style: string) => {
    setPrefs(prev => ({
      ...prev,
      styles: prev.styles.includes(style)
        ? prev.styles.filter(s => s !== style)
        : [...prev.styles, style]
    }));
  };

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-semibold text-text-main flex items-center gap-3">
          Generador IA <Sparkles className="text-brand-deep-lavender" />
        </h2>
        <p className="text-text-sub mt-2">Dime cómo te sientes y crearé el look perfecto para ti.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
        {/* Input Panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="cute-card space-y-8"
        >
          <div className="space-y-3">
            <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">
              Tu estado de ánimo
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {MOODS.map(m => (
                <button
                  key={m}
                  onClick={() => setPrefs(prev => ({ ...prev, mood: m }))}
                  className={cn(
                    "tag text-xs",
                    prefs.mood === m && "tag-selected"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            <textarea
              value={prefs.mood}
              onChange={(e) => setPrefs(prev => ({ ...prev, mood: e.target.value }))}
              placeholder="O escribe cómo te sientes..."
              className="w-full px-4 py-4 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 min-h-[80px] text-sm"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">
              Estilos para combinar
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map(s => (
                <button
                  key={s}
                  onClick={() => toggleStyle(s)}
                  className={cn(
                    "tag",
                    prefs.styles.includes(s) && "tag-selected"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {prefs.styles.includes('Otro') && (
              <input 
                type="text"
                placeholder="Especifica el estilo..."
                value={prefs.customStyle}
                onChange={(e) => setPrefs(prev => ({ ...prev, customStyle: e.target.value }))}
                className="w-full px-4 py-2 rounded-xl bg-brand-bg border border-brand-border text-sm mt-2"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">
                Ocasión
              </label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map(o => (
                  <button
                    key={o}
                    onClick={() => setPrefs(prev => ({ ...prev, occasion: o }))}
                    className={cn(
                      "tag text-xs",
                      prefs.occasion === o && "tag-selected"
                    )}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {prefs.occasion === 'Otro' && (
                <input 
                  type="text"
                  placeholder="Especifica la ocasión..."
                  value={prefs.customOccasion}
                  onChange={(e) => setPrefs(prev => ({ ...prev, customOccasion: e.target.value }))}
                  className="w-full px-4 py-2 rounded-xl bg-brand-bg border border-brand-border text-sm mt-2"
                />
              )}
            </div>

            <div className="space-y-3">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">
                Clima
              </label>
              <div className="flex flex-wrap gap-2">
                {WEATHER.map(w => (
                  <button
                    key={w}
                    onClick={() => setPrefs(prev => ({ ...prev, weather: w }))}
                    className={cn(
                      "tag text-xs",
                      prefs.weather === w && "tag-selected"
                    )}
                  >
                    {w}
                  </button>
                ))}
              </div>
              {prefs.weather === 'Otro' && (
                <input 
                  type="text"
                  placeholder="Especifica el clima..."
                  value={prefs.customWeather}
                  onChange={(e) => setPrefs(prev => ({ ...prev, customWeather: e.target.value }))}
                  className="w-full px-4 py-2 rounded-xl bg-brand-bg border border-brand-border text-sm mt-2"
                />
              )}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary w-full py-5 text-lg flex items-center justify-center gap-3 disabled:opacity-50 whitespace-nowrap px-8"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin shrink-0" />
                <span>{loadingMessage}</span>
              </>
            ) : (
              <>
                <Sparkles size={22} className="shrink-0" />
                <span>Generar Outfit Perfecto ✨</span>
              </>
            )}
          </button>
        </motion.div>

        {/* Result Panel */}
        <div className="space-y-6 lg:col-span-1">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                {/* Visual Representation */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-brand-deep-lavender ml-1">Tu Look Armado</h4>
                  <OutfitVisualization items={result.items} />
                </div>

                <div className="cute-card border-2 border-brand-lavender relative">
                  <div className="absolute -top-3 right-5 bg-brand-deep-lavender text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    AI Sugerencia
                  </div>
                  
                  <h3 className="text-lg font-semibold text-brand-deep-lavender mb-2">
                    {prefs.occasion} {prefs.styles[0] || ''}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="tag text-[9px] py-0.5 px-2">{result.outfit.occasion}</span>
                    <span className="tag text-[9px] py-0.5 px-2">{result.outfit.weather}</span>
                    {result.outfit.mood && <span className="tag text-[9px] py-0.5 px-2">{result.outfit.mood}</span>}
                  </div>

                  <div className="space-y-4">
                    {result.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 pb-4 border-b border-brand-border last:border-0 last:pb-0">
                        <div className="w-[60px] h-[60px] rounded-xl bg-brand-bg flex items-center justify-center text-2xl overflow-hidden border border-brand-border">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span>{item.type === 'Superior' ? '👕' : item.type === 'Inferior' ? '👗' : '👠'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-text-main truncate">{item.name}</h4>
                          <div className="flex flex-wrap gap-1 mt-1">
                            <div className="flex items-center gap-1.5 mr-1">
                              <div 
                                className="w-2.5 h-2.5 rounded-full border border-brand-border shadow-sm" 
                                style={{ backgroundColor: item.hexColor || item.color.toLowerCase() }} 
                              />
                              <span className="text-[10px] text-text-sub font-medium">{item.color} • {item.type}</span>
                            </div>
                            {item.style.map(s => (
                              <span key={s} className="text-[9px] px-1 bg-brand-bg rounded text-text-sub border border-brand-border h-fit self-center">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-brand-border space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-brand-deep-lavender">Nota de la IA</h4>
                      <p className="text-[12px] leading-relaxed text-text-sub italic">
                        "{result.outfit.explanation}"
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={handleToggleFavorite}
                      className={cn(
                        "flex-1 btn-secondary py-2 text-xs flex items-center justify-center gap-2",
                        isFavorite && "bg-brand-pink text-pink-600 border-brand-pink"
                      )}
                    >
                      <Heart size={14} fill={isFavorite ? "currentColor" : "none"} /> 
                      {isFavorite ? 'Guardado' : 'Favorito'}
                    </button>
                    <button 
                      onClick={() => setResult(null)}
                      className="flex-1 btn-secondary py-2 text-xs flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={14} /> Nuevo
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="cute-card border-dashed border-2 border-brand-border bg-transparent shadow-none flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-16 h-16 bg-brand-sidebar rounded-full flex items-center justify-center border border-brand-border mb-4">
                  <Sparkles className="text-brand-deep-lavender opacity-20" size={32} />
                </div>
                <p className="text-text-sub text-sm max-w-[200px] mb-6">
                  Configura tus preferencias para ver tu sugerencia aquí
                </p>
                <div className="p-4 bg-brand-bg rounded-xl border border-brand-border text-[10px] text-text-sub uppercase tracking-widest font-bold">
                  Usa el panel de la izquierda
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
