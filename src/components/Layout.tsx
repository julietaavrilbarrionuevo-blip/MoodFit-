import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Shirt, Sparkles, Heart, LogOut, X, Menu, User as UserIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Inicio' },
    { path: '/wardrobe', icon: MiArmarioIcon, label: 'Mi Armario' },
    { path: '/generator', icon: Sparkles, label: 'Generador IA' },
    { path: '/favorites', icon: Heart, label: 'Favoritos' },
    { path: '/profile', icon: UserIcon, label: 'Perfil' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-bg">
      {/* Mobile Header */}
      <header className="md:hidden bg-brand-sidebar p-4 flex justify-between items-center sticky top-0 z-50 border-b border-brand-border">
        <h1 className="text-xl font-bold text-brand-deep-lavender flex items-center gap-2">
          MoodFit ✨
        </h1>
        <button onClick={handleLogout} className="p-2 text-text-sub">
          <LogOut size={20} />
        </button>
      </header>

      {/* Sidebar Desktop */}
      <aside 
        className={cn(
          "hidden md:flex flex-col bg-brand-sidebar h-screen sticky top-0 p-6 border-r border-brand-border transition-all duration-300 relative",
          isCollapsed ? "w-[80px]" : "w-[240px]"
        )}
      >
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 w-6 h-6 bg-brand-sidebar border border-brand-border rounded-full flex items-center justify-center text-text-sub hover:text-brand-deep-lavender shadow-sm z-10"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className={cn("mb-14 mt-4 overflow-hidden", isCollapsed ? "text-center" : "")}>
          <h1 className={cn("font-bold text-brand-deep-lavender flex items-center gap-2 whitespace-nowrap", isCollapsed ? "text-xl justify-center" : "text-2xl")}>
            MoodFit {!isCollapsed && "✨"}
          </h1>
        </div>

        <nav className="flex-1">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    title={isCollapsed ? item.label : ""}
                    className={cn(
                      "flex items-center gap-3 rounded-xl transition-all duration-200 text-[15px] font-medium",
                      isCollapsed ? "justify-center p-3" : "px-[18px] py-[14px]",
                      isActive 
                        ? "bg-brand-bg text-text-main" 
                        : "text-text-sub hover:bg-brand-bg/50"
                    )}
                  >
                    <item.icon size={18} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto space-y-4">
          <div className={cn("flex items-center gap-3 py-3", isCollapsed ? "justify-center" : "px-2")}>
            <div className="w-10 h-10 rounded-full bg-brand-pink border-2 border-brand-sidebar shadow-sm flex items-center justify-center text-pink-600 font-bold shrink-0">
              {user?.name?.[0] || 'U'}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-text-main truncate">{user?.name}</p>
                <p className="text-[11px] text-text-sub truncate">{user?.email}</p>
              </div>
            )}
          </div>
          
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full text-text-sub hover:text-red-500 transition-all text-sm font-medium",
              isCollapsed ? "justify-center p-3" : "px-4 py-3"
            )}
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-[40px] md:px-[60px] pb-24 md:pb-10 overflow-y-auto">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-6xl mx-auto"
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-brand-sidebar border-t border-brand-border p-2 flex justify-around items-center z-50">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all",
                isActive ? "text-brand-deep-lavender" : "text-text-sub"
              )}
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function MiArmarioIcon(props: any) {
  return <Shirt {...props} />;
}
