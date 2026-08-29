import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout({ title, subtitle, actions, children }) {
  const { user } = useAuth();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <header className="top-header">
          <div>
            <div className="page-title">{title}</div>
            {subtitle && <div className="page-subtitle">{subtitle}</div>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </header>
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
