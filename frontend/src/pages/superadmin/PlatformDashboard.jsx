import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { adminService } from '../../services/services';
import { PageLoader, Alert, formatDate } from '../../components/common/Common';
import {
  Building2, Users, CheckSquare, Clock, TrendingUp, Activity
} from 'lucide-react';

export default function PlatformDashboard() {
  const [stats, setStats] = useState(null);
  const [orgs,  setOrgs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, orgsRes] = await Promise.all([
          adminService.getStats(),
          adminService.getOrganizations(),
        ]);
        setStats(statsRes.data);
        setOrgs(orgsRes.data);
      } catch (e) {
        setError('Failed to load platform data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <AppLayout title="Platform Overview"><PageLoader /></AppLayout>;

  return (
    <AppLayout title="Platform Overview" subtitle="Real-time view of all organizations and users">
      <Alert type="error" message={error} />

      {/* Stat cards */}
      {stats && (
        <div className="stats-grid">
          <StatCard icon={<Building2 size={20} />} label="Organizations" value={stats.totalOrganizations} color="blue" />
          <StatCard icon={<Users size={20} />} label="Total Users" value={stats.totalUsers} color="violet" />
          <StatCard icon={<Users size={20} />} label="Employees" value={stats.totalEmployees} color="green" />
          <StatCard icon={<Clock size={20} />} label="Pending Tasks" value={stats.totalTasksPending} color="amber" />
          <StatCard icon={<Activity size={20} />} label="In Progress" value={stats.totalTasksInProgress} color="cyan" />
          <StatCard icon={<CheckSquare size={20} />} label="Completed" value={stats.totalTasksCompleted} color="green" />
        </div>
      )}

      {/* Task completion progress */}
      {stats && stats.totalTasks > 0 && (
        <div className="card mb-6">
          <div className="card-title">Platform Task Progress</div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm text-muted">
              {stats.totalTasksCompleted} / {stats.totalTasks} tasks completed
            </span>
            <span className="text-sm font-semibold" style={{ color: 'var(--color-success)' }}>
              {Math.round((stats.totalTasksCompleted / stats.totalTasks) * 100)}%
            </span>
          </div>
          <div className="progress-bar-wrap">
            <div
              className="progress-bar-fill green"
              style={{ width: `${(stats.totalTasksCompleted / stats.totalTasks) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Organizations list */}
      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Organizations ({orgs.length})</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Employees</th>
              <th>Tasks</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {orgs.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  No organizations yet
                </td>
              </tr>
            ) : (
              orgs.map(org => (
                <tr key={org.id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{org.name}</td>
                  <td>{org.employeeCount ?? 0}</td>
                  <td>{org.taskCount ?? 0}</td>
                  <td>{formatDate(org.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-value">{value ?? 0}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
