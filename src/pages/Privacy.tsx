import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export function Privacy() {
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
          <h1 className="text-3xl font-bold text-text-main">Política de Privacidad</h1>
          <p className="text-text-sub">Última actualización: 16 de abril de 2026</p>
          
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">1. Información que Recopilamos</h2>
            <p className="text-text-sub">Recopilamos información básica como tu nombre, correo electrónico y fotos de tus prendas para poder ofrecerte el servicio de generación de outfits.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">2. Uso de la Información</h2>
            <p className="text-text-sub">Tu información se utiliza exclusivamente para personalizar tu experiencia y mejorar nuestros algoritmos de IA.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">3. Seguridad</h2>
            <p className="text-text-sub">Implementamos medidas de seguridad para proteger tus datos personales contra el acceso no autorizado.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-text-main">4. Tus Derechos</h2>
            <p className="text-text-sub">Puedes eliminar tu cuenta y todos tus datos asociados en cualquier momento desde la configuración de tu perfil.</p>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
