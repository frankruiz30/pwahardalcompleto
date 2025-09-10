import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import LandingPage from './LandingPage';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando aplicación...</div>;
  }

  if (user) {
    return <div className="min-h-screen flex items-center justify-center">Redirigiendo...</div>;
  }

  return <LandingPage />;
};

export default Index;
