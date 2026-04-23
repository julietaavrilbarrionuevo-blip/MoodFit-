import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export function Terms() {
  return (
    <div className="min-h-screen bg-brand-bg p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link to="/" className="inline-flex items-center gap-2 text-brand-deep-lavender font-semibold hover:underline">
          <ChevronLeft size={20} /> Volver
        </Link>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="cute-card space-y-6"
        >
          <h1 className="text-3xl font-bold text-text-main">Términos de Servicio</h1>
          <p className="text-text-sub">Última actualización: 16 de abril de 2026</p>
          
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">1. Aceptación de los Términos</h2>
            <p className="text-text-sub">Al acceder y utilizar MoodFit, aceptas cumplir con estos términos y condiciones.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">2. Uso del Servicio</h2>
            <p className="text-text-sub">MoodFit es una plataforma para la gestión personal de vestuario. No debes utilizar el servicio para fines ilegales o no autorizados.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">3. Propiedad Intelectual</h2>
            <p className="text-text-sub">Todo el contenido generado por la IA y el diseño de la aplicación son propiedad de MoodFit o sus licenciantes.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">4. Limitación de Responsabilidad</h2>
            <p className="text-text-sub">MoodFit no se hace responsable de las decisiones de moda que tomes basándote en nuestras sugerencias de IA. ¡Usa tu propio criterio!</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
