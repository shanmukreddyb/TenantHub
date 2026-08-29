import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PrivateRoute, RoleRoute, ROLE_DASHBOARDS } from './routes/ProtectedRoutes';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Super Admin Pages
import PlatformDashboard from './pages/superadmin/PlatformDashboard';
import OrganizationsPage from './pages/superadmin/OrganizationsPage';
import UsersPage from './pages/superadmin/UsersPage';

// Org Admin Pages
import OrgDashboard from './pages/orgadmin/OrgDashboard';
import EmployeesPage from './pages/orgadmin/EmployeesPage';
import TasksPage from './pages/orgadmin/TasksPage';
import OrgSettingsPage from './pages/orgadmin/OrgSettingsPage';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeTasksPage from './pages/employee/EmployeeTasksPage';

function RootRedirect() {
  const { user, isAuthenticated, initialized } = useAuth();

  if (!initialized) {
    return (
      <div className="loading-spinner" style={{ height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={ROLE_DASHBOARDS[user?.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Root & Auth */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── SUPER ADMIN ROUTES ────────────────────── */}
          <Route
            path="/admin/dashboard"
            element={
              <RoleRoute roles={['SUPER_ADMIN']}>
                <PlatformDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/organizations"
            element={
              <RoleRoute roles={['SUPER_ADMIN']}>
                <OrganizationsPage />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RoleRoute roles={['SUPER_ADMIN']}>
                <UsersPage />
              </RoleRoute>
            }
          />

          {/* ── ORG ADMIN ROUTES ──────────────────────── */}
          <Route
            path="/org/dashboard"
            element={
              <RoleRoute roles={['ORG_ADMIN']}>
                <OrgDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/org/employees"
            element={
              <RoleRoute roles={['ORG_ADMIN']}>
                <EmployeesPage />
              </RoleRoute>
            }
          />
          <Route
            path="/org/tasks"
            element={
              <RoleRoute roles={['ORG_ADMIN']}>
                <TasksPage />
              </RoleRoute>
            }
          />
          <Route
            path="/org/settings"
            element={
              <RoleRoute roles={['ORG_ADMIN']}>
                <OrgSettingsPage />
              </RoleRoute>
            }
          />

          {/* ── EMPLOYEE ROUTES ───────────────────────── */}
          <Route
            path="/employee/dashboard"
            element={
              <RoleRoute roles={['EMPLOYEE']}>
                <EmployeeDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/employee/tasks"
            element={
              <RoleRoute roles={['EMPLOYEE']}>
                <EmployeeTasksPage />
              </RoleRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
