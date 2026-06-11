import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isAuthenticated } from '@/lib/auth';

export default function PrivateRoute() {
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setAuth(isAuthenticated());
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="h-10 w-10 border-2 border-gray-200 border-t-[#32373F] rounded-full animate-spin" />
      </div>
    );
  }

  return auth ? (
    <Outlet />
  ) : (
    <Navigate to={`/?redirectTo=${encodeURIComponent(location.pathname)}`} replace />
  );
}
