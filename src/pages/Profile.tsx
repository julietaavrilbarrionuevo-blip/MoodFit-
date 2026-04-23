import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User as UserIcon, Mail, Sparkles, Save, Camera, Moon, Sun } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';

const STYLES = ['Casual', 'Formal', 'Deportivo', 'Elegante', 'Streetwear', 'Minimalista', 'Vintage', 'Business casual', 'Fiesta', 'Aesthetic', 'Romántico', 'Urbano', 'Gótico', 'Boho', 'Preppy', 'Grunge'];
const COLORS = ['Blanco', 'Negro', 'Azul', 'Rojo', 'Verde', 'Amarillo', 'Rosa', 'Gris', 'Beige', 'Marrón', 'Morado', 'Naranja', 'Turquesa', 'Dorado', 'Plateado', 'Lila', 'Celeste', 'Borgonia'];

export function Profile() {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [newStyle, setNewStyle] = useState('');
  const [newColor, setNewColor] = useState('');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    preferences: {
      styles: user?.preferences?.styles || [],
      colors: user?.preferences?.colors || [],
    }
  });

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addCustomStyle = () => {
    if (newStyle && !formData.preferences.styles.includes(newStyle)) {
      setFormData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          styles: [...prev.preferences.styles, newStyle]
        }
      }));
      setNewStyle('');
    }
  };

  const addCustomColor = () => {
    if (newColor && !formData.preferences.colors.includes(newColor)) {
      setFormData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          colors: [...prev.preferences.colors, newColor]
        }
      }));
      setNewColor('');
    }
  };

  const toggleStyle = (style: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        styles: prev.preferences.styles.includes(style)
          ? prev.preferences.styles.filter(s => s !== style)
          : [...prev.preferences.styles, style]
      }
    }));
  };

  const toggleColor = (color: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        colors: prev.preferences.colors.includes(color)
          ? prev.preferences.colors.filter(c => c !== color)
          : [...prev.preferences.colors, color]
      }
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-semibold text-text-main">Mi Perfil</h2>
          <p className="text-text-sub mt-2">Personaliza tu experiencia en MoodFit</p>
        </div>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="btn-secondary">
            Editar Perfil
          </button>
        ) : (
          <button onClick={handleSave} className="btn-primary flex items-center gap-2">
            <Save size={18} /> Guardar Cambios
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
        {/* Left Column: Avatar & Basic Info */}
        <div className="space-y-6">
          <div className="cute-card flex flex-col items-center text-center p-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-brand-pink border-4 border-brand-sidebar shadow-md flex items-center justify-center text-4xl font-bold text-pink-600 mb-4 overflow-hidden">
                {formData.avatar ? (
                  <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.[0] || 'U'
                )}
              </div>
              {isEditing && (
                <label className="absolute bottom-4 right-0 p-2 bg-brand-sidebar rounded-full shadow-sm border border-brand-border text-text-sub hover:text-brand-deep-lavender cursor-pointer">
                  <Camera size={16} />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
              )}
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Nombre de usuario</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-2 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20"
                  />
                ) : (
                  <h3 className="text-xl font-bold text-text-main">{user?.name}</h3>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Correo electrónico</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20"
                  />
                ) : (
                  <p className="text-sm text-text-sub flex items-center gap-2 justify-center mt-1">
                    <Mail size={14} /> {user?.email}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Preferences & Details */}
        <div className="space-y-6">
          <div className="cute-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-lavender rounded-xl text-brand-deep-lavender">
                {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
              </div>
              <div>
                <h4 className="font-semibold text-text-main">Modo Oscuro</h4>
                <p className="text-xs text-text-sub">Cambia la apariencia de la app</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={cn(
                "w-12 h-6 rounded-full transition-all relative",
                theme === 'dark' ? "bg-brand-deep-lavender" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-4 h-4 rounded-full transition-all",
                theme === 'dark' ? "left-7 bg-white" : "left-1 bg-brand-deep-lavender"
              )} />
            </button>
          </div>

          <div className="cute-card space-y-6">
            <div className="space-y-2">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub">Sobre mí</label>
              {isEditing ? (
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Cuéntanos un poco sobre tu estilo..."
                  className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 min-h-[100px]"
                />
              ) : (
                <p className="text-text-main leading-relaxed">
                  {user?.bio || 'Aún no has escrito nada sobre ti. ¡Cuéntanos tu estilo! ✨'}
                </p>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-brand-border">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">Mis Estilos Favoritos</label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map(style => (
                  <button
                    key={style}
                    disabled={!isEditing}
                    onClick={() => toggleStyle(style)}
                    className={cn(
                      "tag",
                      formData.preferences.styles.includes(style) && "tag-selected",
                      !isEditing && "cursor-default opacity-80"
                    )}
                  >
                    {style}
                  </button>
                ))}
                {formData.preferences.styles.filter(s => !STYLES.includes(s)).map(style => (
                  <button
                    key={style}
                    disabled={!isEditing}
                    onClick={() => toggleStyle(style)}
                    className={cn(
                      "tag tag-selected",
                      !isEditing && "cursor-default opacity-80"
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
              {isEditing && (
                <div className="flex gap-2 mt-2">
                  <input 
                    type="text" 
                    placeholder="Otro estilo..." 
                    value={newStyle}
                    onChange={(e) => setNewStyle(e.target.value)}
                    className="flex-1 px-3 py-1 text-sm rounded-lg border border-brand-border focus:outline-none"
                  />
                  <button onClick={addCustomStyle} className="btn-secondary py-1 px-3 text-xs">Añadir</button>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-brand-border">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub block">Colores Preferidos</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(color => (
                  <button
                    key={color}
                    disabled={!isEditing}
                    onClick={() => toggleColor(color)}
                    className={cn(
                      "tag",
                      formData.preferences.colors.includes(color) && "tag-selected",
                      !isEditing && "cursor-default opacity-80"
                    )}
                  >
                    {color}
                  </button>
                ))}
                {formData.preferences.colors.filter(c => !COLORS.includes(c)).map(color => (
                  <button
                    key={color}
                    disabled={!isEditing}
                    onClick={() => toggleColor(color)}
                    className={cn(
                      "tag tag-selected",
                      !isEditing && "cursor-default opacity-80"
                    )}
                  >
                    {color}
                  </button>
                ))}
              </div>
              {isEditing && (
                <div className="flex gap-2 mt-2">
                  <input 
                    type="text" 
                    placeholder="Otro color..." 
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="flex-1 px-3 py-1 text-sm rounded-lg border border-brand-border focus:outline-none"
                  />
                  <button onClick={addCustomColor} className="btn-secondary py-1 px-3 text-xs">Añadir</button>
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end gap-4"
            >
              <button onClick={() => setIsEditing(false)} className="btn-secondary">
                Cancelar
              </button>
              <button onClick={handleSave} className="btn-primary">
                Guardar Cambios
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
