import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, CheckSquare, Settings, LogOut,
  Building2, Shield, BarChart3, Briefcase, ClipboardList
} from 'lucide-react';

const NAV_CONFIG = {
  SUPER_ADMIN: [
    { label: 'Overview', icon: LayoutDashboard, to: '/admin/dashboard' },
    { label: 'Organizations', icon: Building2, to: '/admin/organizations' },
    { label: 'Users', icon: Users, to: '/admin/users' },
  ],
  ORG_ADMIN: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/org/dashboard' },
    { label: 'Employees', icon: Users, to: '/org/employees' },
    { label: 'Tasks', icon: CheckSquare, to: '/org/tasks' },
    { label: 'Settings', icon: Settings, to: '/org/settings' },
  ],
  EMPLOYEE: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/employee/dashboard' },
    { label: 'My Tasks', icon: ClipboardList, to: '/employee/tasks' },
  ],
};

const ROLE_BADGE = {
  SUPER_ADMIN: { label: '⚡ Super Admin', cls: 'super-admin' },
  ORG_ADMIN:   { label: '🏢 Org Admin',   cls: 'org-admin' },
  EMPLOYEE:    { label: '👤 Employee',     cls: 'employee' },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const navItems  = NAV_CONFIG[user.role] || [];
  const roleBadge = ROLE_BADGE[user.role];
  const initials  = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">T</div>
          <span className="sidebar-logo-text">TenantHub</span>
        </div>
        {roleBadge && (
          <div className={`sidebar-role-badge ${roleBadge.cls}`}>
            {roleBadge.label}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-email">{user.email}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
