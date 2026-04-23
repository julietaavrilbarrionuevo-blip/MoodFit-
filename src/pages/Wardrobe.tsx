import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Tag, Palette, CloudSun, X, Image as ImageIcon, Camera, Upload, Heart, Shirt, Edit3, Sparkles, Loader2 } from 'lucide-react';
import { useWardrobe } from '../hooks/useWardrobe';
import { ClothingType, ClothingItem } from '../types';
import { cn } from '../lib/utils';
import { extractColor } from '../lib/colorExtractor';
import { geminiService } from '../services/gemini';

const CLOTHING_TYPES: ClothingType[] = ['Superior', 'Inferior', 'Calzado', 'Abrigo', 'Accesorio'];
const STYLES = ['Casual', 'Formal', 'Deportivo', 'Elegante', 'Streetwear', 'Minimalista', 'Vintage', 'Business casual', 'Fiesta', 'Aesthetic'];
const SEASONS = ['Verano', 'Invierno', 'Otoño', 'Primavera'];

interface ClothingCardProps {
  key?: React.Key;
  item: ClothingItem;
  toggleFavorite: (id: string) => void;
  startEdit: (item: ClothingItem) => void;
  removeItem: (id: string) => Promise<void>;
}

function ClothingCard({ item, toggleFavorite, startEdit, removeItem }: ClothingCardProps) {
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
          "absolute top-2 right-2 flex flex-col gap-2 transition-opacity duration-200",
          "lg:opacity-0 lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto",
          showButtons ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}>
          <button
            onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
            className={cn(
              "p-2.5 backdrop-blur-sm rounded-xl shadow-sm border border-brand-border transition-all active:scale-90",
              item.isFavorite ? "bg-brand-pink text-pink-600 border-brand-pink" : "bg-brand-sidebar/90 text-text-sub hover:text-brand-deep-lavender"
            )}
          >
            <Heart size={16} fill={item.isFavorite ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); startEdit(item); }}
            className="p-2.5 bg-brand-sidebar/90 backdrop-blur-sm text-text-sub rounded-xl hover:text-brand-deep-lavender shadow-sm border border-brand-border active:scale-90 transition-all font-medium"
          >
            <Edit3 size={16} />
          </button>
          <button
            onClick={async (e) => {
              e.stopPropagation();
              try {
                await removeItem(item.id);
              } catch (err) {
                console.error(err);
              }
            }}
            className="p-2.5 bg-brand-sidebar/90 backdrop-blur-sm text-red-500 rounded-xl hover:bg-red-50 shadow-sm border border-brand-border active:scale-90 transition-transform"
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div className="absolute bottom-2 left-2 pointer-events-none">
          <span className="px-2 py-1 bg-brand-sidebar/90 backdrop-blur-sm text-[10px] font-bold rounded-lg text-text-main uppercase tracking-wider border border-brand-border">
            {item.type}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-semibold text-text-main truncate text-sm">{item.name}</h4>
        <div className="flex items-center gap-2 mt-1">
          <div
            className="w-3.5 h-3.5 rounded-full border border-brand-border shadow-sm"
            style={{ backgroundColor: item.hexColor || (item.color ? item.color.toLowerCase() : '#fff') }}
          />
          <span className="text-xs text-text-sub">{item.color}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-3">
          {item.style.map(s => (
            <span key={s} className="text-[10px] px-2 py-0.5 bg-brand-bg rounded-md text-text-sub border border-brand-border">
              {s}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (item: any) => Promise<void>;
  editingItem: ClothingItem | null;
  defaultType?: ClothingType;
}

function AddItemModal({ isOpen, onClose, onSubmit, editingItem, defaultType }: AddItemModalProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: (defaultType || 'Superior') as ClothingType,
    color: '',
    hexColor: '',
    style: [] as string[],
    season: [] as string[],
    imageUrl: '',
  });

  useEffect(() => {
    if (editingItem) {
      setFormData({
        name: editingItem.name,
        type: editingItem.type,
        color: editingItem.color,
        hexColor: editingItem.hexColor || '',
        style: editingItem.style,
        season: editingItem.season,
        imageUrl: editingItem.imageUrl || '',
      });
    } else {
      setFormData({
        name: '',
        type: defaultType || 'Superior',
        color: '',
        hexColor: '',
        style: [],
        season: [],
        imageUrl: '',
      });
    }
  }, [editingItem, isOpen, defaultType]);

  const handleAnalyzeWithAI = async (image: string) => {
    setIsAnalyzing(true);
    try {
      const result = await geminiService.analyzeClothingImage(image);
      setFormData(prev => ({
        ...prev,
        name: result.name || prev.name,
        type: result.type || prev.type,
        color: result.color || prev.color,
        hexColor: result.hexColor || prev.hexColor,
        style: [...new Set([...prev.style, ...(result.style || [])])].slice(0, 5),
      }));
    } catch (err) {
      console.error("Error analyzing with Gemini", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const toggleStyle = (style: string) => {
    setFormData(prev => ({
      ...prev,
      style: prev.style.includes(style)
        ? prev.style.filter(s => s !== style)
        : [...prev.style, style]
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="cute-card w-full max-w-lg relative z-10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold text-text-main">{editingItem ? 'Editar Prenda' : 'Nueva Prenda'}</h3>
              <button onClick={onClose} className="p-2 text-text-sub hover:text-text-main">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Nombre de la prenda</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20"
                  placeholder="Ej. Camiseta Blanca Oversize"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Tipo</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as ClothingType }))}
                    className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20"
                  >
                    {CLOTHING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Color</label>
                  <div className="flex gap-2">
                    <div className="relative group/color">
                      <div 
                        className="w-12 h-12 rounded-xl border border-brand-border shrink-0 shadow-sm cursor-pointer overflow-hidden transition-all hover:ring-2 hover:ring-brand-deep-lavender/30" 
                        style={{ backgroundColor: formData.hexColor || (formData.color ? formData.color.toLowerCase() : '#fff') }}
                      >
                        <input
                          type="color"
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                          value={formData.hexColor || '#ffffff'}
                          onChange={(e) => setFormData(prev => ({ ...prev, hexColor: e.target.value }))}
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover/color:opacity-100 bg-black/5 transition-opacity pointer-events-none">
                          <Palette size={14} className="text-brand-deep-lavender" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        required
                        value={formData.color}
                        onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20"
                        placeholder="Nombre del color (Ej. Celeste)"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Imagen de la prenda</label>
                <div className="flex gap-4">
                  <label className="flex-1 flex flex-col items-center justify-center py-6 border-2 border-dashed border-brand-border rounded-xl hover:bg-brand-bg cursor-pointer transition-all relative overflow-hidden">
                    {formData.imageUrl ? (
                      <img src={formData.imageUrl} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera size={24} className="text-text-sub mb-2" />
                        <span className="text-[10px] font-bold text-text-sub uppercase">Cámara / Galería</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = async () => {
                            const result = reader.result as string;
                            setFormData(prev => ({ ...prev, imageUrl: result }));
                            handleAnalyzeWithAI(result);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
                {isAnalyzing && (
                  <div className="flex items-center gap-2 px-1 text-brand-deep-lavender">
                    <Loader2 size={14} className="animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">AURA está analizando tu prenda... ✨</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Estilos</label>
                <div className="flex flex-wrap gap-2">
                  {STYLES.map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleStyle(style)}
                      className={cn(
                        "tag text-xs",
                        formData.style.includes(style) && "tag-selected"
                      )}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-4 text-lg">
                Guardar en mi armario
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Wardrobe() {
  const { items, addItem, removeItem, updateItem, toggleFavorite } = useWardrobe();
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);
  const [filter, setFilter] = useState<ClothingType | 'Todos'>('Todos');

  const handleAddItem = async (formData: any) => {
    try {
      if (editingItem) {
        await updateItem(editingItem.id, formData);
      } else {
        await addItem(formData);
      }
      setIsAdding(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Form submission error", error);
    }
  };

  const startEdit = (item: ClothingItem) => {
    setEditingItem(item);
    setIsAdding(true);
  };

  const filteredItems = filter === 'Todos' ? items : items.filter(i => i.type === filter);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-semibold text-text-main">Mi Armario</h2>
        </div>
        <button
          onClick={() => {
            setEditingItem(null);
            setIsAdding(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Añadir Prenda
        </button>
      </header>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {['Todos', ...CLOTHING_TYPES].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type as any)}
            className={cn(
              "tag whitespace-nowrap",
              filter === type && "tag-selected"
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              toggleFavorite={toggleFavorite}
              startEdit={startEdit}
              removeItem={removeItem}
            />
          ))}
        </AnimatePresence>

        {items.length === 0 ? (
          <div className="col-span-full py-20 text-center flex flex-col items-center gap-4">
            <div className="w-20 h-20 bg-brand-sidebar rounded-full flex items-center justify-center border border-brand-border">
              <Shirt size={40} className="text-brand-deep-lavender opacity-20" />
            </div>
            <h3 className="text-xl font-semibold text-text-main">Tu armario está vacío</h3>
            <p className="text-text-sub max-w-xs mx-auto">
              Añade tus primeras prendas para que la IA pueda sugerirte outfits basados en lo que ya tienes.
            </p>
            <button
              onClick={() => {
                setEditingItem(null);
                setIsAdding(true);
              }}
              className="btn-primary mt-4"
            >
              Añadir mi primera prenda
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <p className="text-text-sub">No hay prendas en esta categoría ✨</p>
          </div>
        ) : null}
      </div>

      {/* Add Modal */}
      <AddItemModal 
        isOpen={isAdding} 
        onClose={() => {
          setIsAdding(false);
          setEditingItem(null);
        }}
        onSubmit={handleAddItem}
        editingItem={editingItem}
        defaultType={filter !== 'Todos' ? filter : undefined}
      />
    </div>
  );
}
