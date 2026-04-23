import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Shirt, Heart, Plus, Calendar, ArrowRight, BarChart3, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useWardrobe } from '../hooks/useWardrobe';
import { useFavorites } from '../hooks/useFavorites';
import { useHistory } from '../hooks/useHistory';
import { storage } from '../services/storage';
import { Outfit } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

import { OutfitVisualization } from '../components/OutfitVisualization';

export function Dashboard() {
  const { user } = useAuth();
  const { items } = useWardrobe();
  const { favorites } = useFavorites();
  const { history } = useHistory();
  const [dailyOutfit, setDailyOutfit] = useState<Outfit | null>(null);

  useEffect(() => {
    const daily = storage.getDailyOutfit();
    const today = new Date().toISOString().split('T')[0];
    if (daily && daily.date === today) {
      setDailyOutfit(daily.outfit);
    }
  }, []);

  const moodData = React.useMemo(() => {
    const moods = history.map(h => h.mood).filter(Boolean);
    const counts: Record<string, number> = {};
    moods.forEach(m => {
      counts[m!] = (counts[m!] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).slice(0, 5);
  }, [history]);

  const COLORS = ['#D1C4E9', '#FCE4EC', '#E3F2FD', '#F0E6D2', '#FFFBF2'];

  return (
    <div className="space-y-10">
      <section className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 text-center md:text-left">
        <div className="greeting">
          <h1 className="text-[32px] font-semibold text-text-main">Hola, {user?.name}</h1>
          <p className="text-text-sub">¿Qué estilo quieres llevar hoy?</p>
        </div>
        <Link to="/generator" className="btn-primary w-full md:w-auto flex items-center justify-center gap-3 whitespace-nowrap min-w-fit px-8 py-4">
          <Sparkles size={20} className="shrink-0" />
          <span>Generar Outfit Perfecto ✨</span>
        </Link>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cute-card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center dark:bg-blue-900/20">
            <Shirt size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-sub font-bold">Armario</p>
            <p className="text-xl font-bold text-text-main">{items.length} Prendas</p>
          </div>
        </div>
        <div className="cute-card flex items-center gap-4">
          <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-xl flex items-center justify-center dark:bg-pink-900/20">
            <Heart size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-sub font-bold">Favoritos</p>
            <p className="text-xl font-bold text-text-main">{favorites.length} Outfits</p>
          </div>
        </div>
        <div className="cute-card flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center dark:bg-purple-900/20">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-sub font-bold">Historial</p>
            <p className="text-xl font-bold text-text-main">{history.length} Sesiones</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-text-main">Outfit del día</h3>
          </div>
          
          {dailyOutfit ? (
            <div className="cute-card flex flex-col md:flex-row gap-8 items-center border-l-4 border-l-brand-deep-lavender">
              <div className="w-full md:w-48 shrink-0">
                <OutfitVisualization items={dailyOutfit.items} className="aspect-[3/4] h-auto rounded-xl overflow-hidden" />
              </div>
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-brand-deep-lavender uppercase tracking-widest">
                  <Calendar size={12} />
                  Sugerencia para hoy
                </div>
                <h4 className="text-xl font-bold text-text-main">{dailyOutfit.occasion} • {dailyOutfit.weather}</h4>
                <p className="text-sm text-text-sub italic leading-relaxed">"{dailyOutfit.explanation}"</p>
                <Link to="/generator" className="inline-flex items-center gap-2 text-brand-deep-lavender font-bold text-sm hover:translate-x-1 transition-transform">
                  Ver detalles completos <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="cute-card flex flex-col items-center justify-center py-16 border-dashed border-2 border-brand-border bg-transparent shadow-none">
              <div className="p-4 bg-brand-sidebar rounded-full mb-4 shadow-sm border border-brand-border">
                <Sparkles className="text-brand-deep-lavender" size={32} />
              </div>
              <p className="text-text-sub text-center max-w-xs">
                Cada día generamos un look especial para ti. ¡Descubre tu outfit de hoy!
              </p>
              <Link to="/generator" className="mt-6 btn-secondary">
                Ver mi sugerencia diaria
              </Link>
            </div>
          )}
        </section>

        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-text-main">Tus Moods</h3>
          </div>
          <div className="cute-card h-[300px]">
            {moodData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodData} layout="vertical" margin={{ left: -20, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} fontSize={10} width={70} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontSize: '10px' }}
                    cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                    {moodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <BarChart3 className="text-brand-border mb-3" size={32} />
                <p className="text-xs text-text-sub font-medium">Usa el generador para ver tus tendencias de ánimo aquí ✨</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
