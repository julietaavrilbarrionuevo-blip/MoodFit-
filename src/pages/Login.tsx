import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';

export function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<React.ReactNode>('');
  const { loginWithGoogle, login, register } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Google login error:', err);
      if (err.code === 'auth/network-request-failed') {
        setError(
          <div className="space-y-2">
            <p>Error de conexión detectado (bloqueo de iframe).</p>
            <p className="font-bold">Para solucionar esto, abre la app en una pestaña nueva:</p>
            <a 
              href={window.location.href} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-brand-deep-lavender text-white rounded-lg hover:bg-opacity-90 transition-all text-sm"
            >
              Abrir en pestaña nueva ↗
            </a>
          </div>
        );
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Inicio de sesión cancelado.');
      } else {
        setError('Error al iniciar con Google: ' + err.message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister && password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      if (email && name) {
        if (isRegister) {
          await register(email, name, password);
        } else {
          await login(email, name, password);
        }
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message === 'Firebase: Error (auth/invalid-credential).' 
        ? 'Email o contraseña incorrectos' 
        : 'Error: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-brand-bg relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-lavender/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-pink/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="cute-card w-full max-w-md space-y-8 relative z-10"
      >
        <div className="text-center">
          <Link to="/" className="inline-block text-4xl font-bold text-brand-deep-lavender mb-2">MoodFit ✨</Link>
          <p className="text-text-sub">
            {isRegister ? 'Crea tu cuenta fashionista' : 'Bienvenida de nuevo, fashionista'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub ml-1">Tu nombre</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 transition-all"
              placeholder="Ej. Julieta"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub ml-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 transition-all"
              placeholder="tu@email.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub ml-1">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 transition-all"
              placeholder="••••••••"
            />
          </div>

          {isRegister && (
            <div className="space-y-2">
              <label className="text-[12px] uppercase tracking-[1px] font-semibold text-text-sub ml-1">Confirmar Contraseña</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-brand-bg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-deep-lavender/20 transition-all"
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <p className="text-red-500 text-xs font-medium ml-1">{error}</p>
          )}

          <button type="submit" className="btn-primary w-full text-lg py-4">
            {isRegister ? 'Crear Cuenta' : 'Entrar al Armario'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-brand-border"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-brand-sidebar px-2 text-text-sub">O continuar con</span>
            </div>
          </div>

          <button 
            type="button" 
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white text-gray-700 border border-brand-border font-semibold hover:bg-gray-50 transition-all shadow-sm"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Google
          </button>
        </form>

        <p className="text-center text-sm text-text-sub">
          {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'} {' '}
          <button 
            onClick={() => {
              setIsRegister(!isRegister);
              setPassword('');
              setConfirmPassword('');
              setError('');
            }}
            className="text-brand-deep-lavender font-semibold hover:underline"
          >
            {isRegister ? 'Inicia Sesión' : 'Regístrate'}
          </button>
        </p>

        <div className="pt-4 border-t border-brand-border flex justify-center gap-4 text-[10px] uppercase tracking-widest text-text-sub font-bold">
          <Link to="/terms" className="hover:text-brand-deep-lavender">Términos</Link>
          <Link to="/privacy" className="hover:text-brand-deep-lavender">Privacidad</Link>
        </div>
      </motion.div>
    </div>
  );
}
