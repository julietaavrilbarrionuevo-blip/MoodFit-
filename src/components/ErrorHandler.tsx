import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X, ShieldAlert } from 'lucide-react';
import { FirestoreErrorInfo } from '../lib/errorUtils';

interface ErrorMessage {
  id: string;
  title: string;
  message: string;
  type: 'error' | 'warning' | 'security';
}

export function ErrorHandler() {
  const [errors, setErrors] = useState<ErrorMessage[]>([]);

  const addError = useCallback((error: any) => {
    let title = "Ocurrió un error";
    let message = "Algo salió mal. Por favor intenta de nuevo.";
    let type: ErrorMessage['type'] = 'error';

    try {
      if (typeof error === 'string' && error.startsWith('{')) {
        const info = JSON.parse(error) as FirestoreErrorInfo;
        if (info.error.includes('Missing or insufficient permissions')) {
          title = "Permiso denegado";
          message = "No tienes permiso para realizar esta acción. Verifica tu cuenta.";
          type = 'security';
        } else {
          message = info.error;
        }
      } else if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'string') {
        message = error;
      }
    } catch (e) {
      // Fallback
    }

    const id = Math.random().toString(36).substr(2, 9);
    setErrors(prev => [...prev, { id, title, message, type }]);

    // Auto remove after 5 seconds
    setTimeout(() => {
      setErrors(prev => prev.filter(err => err.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      // Check if it's a FirestoreErrorInfo string
      if (event.error?.message?.startsWith('{')) {
        addError(event.error.message);
      } else {
        addError(event.error);
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      if (reason?.message?.startsWith('{') || typeof reason === 'string') {
        addError(reason?.message || reason);
      } else {
        addError(reason);
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [addError]);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {errors.map(err => (
          <motion.div
            key={err.id}
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="pointer-events-auto min-w-[300px] max-w-sm bg-white rounded-2xl shadow-xl border border-brand-border overflow-hidden"
          >
            <div className="flex items-start gap-4 p-4">
              <div className={`p-2 rounded-xl shrink-0 ${
                err.type === 'security' ? 'bg-red-50 text-red-500' :
                err.type === 'warning' ? 'bg-amber-50 text-amber-500' : 
                'bg-red-50 text-red-500'
              }`}>
                {err.type === 'security' ? <ShieldAlert size={24} /> : <AlertCircle size={24} />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-text-main">{err.title}</h4>
                <p className="text-xs text-text-sub mt-1 leading-relaxed line-clamp-3">
                  {err.message}
                </p>
              </div>
              <button 
                onClick={() => setErrors(prev => prev.filter(e => e.id !== err.id))}
                className="p-1 hover:bg-brand-bg rounded-lg transition-colors text-text-sub"
              >
                <X size={16} />
              </button>
            </div>
            <div className={`h-1 animate-progress ${
              err.type === 'security' ? 'bg-red-500' :
              err.type === 'warning' ? 'bg-amber-500' : 
              'bg-red-500'
            }`} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
