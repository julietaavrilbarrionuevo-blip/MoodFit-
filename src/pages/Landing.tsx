import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Sparkles, Shirt, Heart, Zap } from 'lucide-react';

export function Landing() {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-brand-lavender/20 dark:bg-brand-lavender/5 rounded-full blur-3xl" 
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-brand-pink/20 dark:bg-brand-pink/5 rounded-full blur-3xl" 
        />
      </div>

      <div className="max-w-4xl w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-sidebar rounded-full shadow-sm border border-brand-border text-brand-deep-lavender font-bold text-sm mb-6">
            <Sparkles size={16} />
            <span>Tu estilo, tu vibra, tu IA</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold text-text-main tracking-tight leading-[1.1] mb-8">
            MoodFit <span className="text-brand-deep-lavender">✨</span>
          </h1>
          
          <p className="text-xl text-text-sub max-w-2xl mx-auto leading-relaxed mb-12">
            El armario inteligente que entiende cómo te sientes. <br className="hidden md:block" />
            Vístete con confianza todos los días.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/login" className="btn-primary text-xl px-12 py-5 w-full sm:w-auto group">
              Entrar al Armario
              <motion.span 
                className="inline-block ml-2"
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-50"
        >
          <div className="flex flex-col items-center gap-2">
            <Shirt className="text-brand-deep-lavender" />
            <span className="text-xs font-bold uppercase tracking-widest">Armario</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Sparkles className="text-brand-deep-lavender" />
            <span className="text-xs font-bold uppercase tracking-widest">IA</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Heart className="text-brand-deep-lavender" />
            <span className="text-xs font-bold uppercase tracking-widest">Estilo</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="text-brand-deep-lavender" />
            <span className="text-xs font-bold uppercase tracking-widest">Vibra</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
