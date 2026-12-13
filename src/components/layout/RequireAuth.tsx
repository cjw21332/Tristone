import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../../lib/auth';

export default function RequireAuth() {
  const location = useLocation();
  return isAuthenticated() ? <Outlet /> : <Navigate to="/" replace state={{ from: location.pathname }} />;
}
