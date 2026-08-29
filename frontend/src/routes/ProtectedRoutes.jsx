import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Role → default dashboard mapping
export const ROLE_DASHBOARDS = {
  SUPER_ADMIN: '/admin/dashboard',
  ORG_ADMIN:   '/org/dashboard',
  EMPLOYEE:    '/employee/dashboard',
};

/** Blocks unauthenticated users and redirects to /login */
export function PrivateRoute({ children }) {
  const { isAuthenticated, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="loading-spinner" style={{ height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

/** Blocks users without the required role(s) */
export function RoleRoute({ children, roles }) {
  const { user, isAuthenticated, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="loading-spinner" style={{ height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    const dash = ROLE_DASHBOARDS[user?.role] || '/login';
    return <Navigate to={dash} replace />;
  }

  return children;
}
