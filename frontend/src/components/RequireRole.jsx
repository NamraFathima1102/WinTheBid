import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireRole({ allow }) {
  const { role } = useAuth();
  const location = useLocation();
  if (allow.includes(role)) return <Outlet />;
  if (role === 'GUEST') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Navigate to={role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
}
