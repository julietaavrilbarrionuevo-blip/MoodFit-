import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { AuthGuard } from './components/AuthGuard';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Wardrobe } from './pages/Wardrobe';
import { Generator } from './pages/Generator';
import { Favorites } from './pages/Favorites';
import { Profile } from './pages/Profile';
import { Terms } from './pages/Terms';
import { Privacy } from './pages/Privacy';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorHandler } from './components/ErrorHandler';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ErrorHandler />
          <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        <Route path="/dashboard" element={
          <AuthGuard>
            <Layout>
              <Dashboard />
            </Layout>
          </AuthGuard>
        } />
        
        <Route path="/wardrobe" element={
          <AuthGuard>
            <Layout>
              <Wardrobe />
            </Layout>
          </AuthGuard>
        } />
        
        <Route path="/generator" element={
          <AuthGuard>
            <Layout>
              <Generator />
            </Layout>
          </AuthGuard>
        } />
        
        <Route path="/favorites" element={
          <AuthGuard>
            <Layout>
              <Favorites />
            </Layout>
          </AuthGuard>
        } />

        <Route path="/profile" element={
          <AuthGuard>
            <Layout>
              <Profile />
            </Layout>
          </AuthGuard>
        } />

        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </AuthProvider>
    </ThemeProvider>
  );
}
