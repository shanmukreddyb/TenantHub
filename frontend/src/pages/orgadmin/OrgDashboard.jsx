import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { organizationService, employeeService, taskService } from '../../services/services';
import { useAuth } from '../../context/AuthContext';
import { PageLoader, Alert, TaskBadge, formatDate } from '../../components/common/Common';
import { Users, CheckSquare, Clock, Activity, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function OrgDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [org, setOrg]         = useState(null);
  const [employees, setEmps]  = useState([]);
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    Promise.all([
      organizationService.getMe(),
      employeeService.getAll(),
      taskService.getAll(),
    ])
      .then(([orgRes, empRes, taskRes]) => {
        setOrg(orgRes.data);
        setEmps(empRes.data);
        setTasks(taskRes.data);
      })
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout title="Dashboard"><PageLoader /></AppLayout>;

  const pending    = tasks.filter(t => t.status === 'PENDING').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const completed  = tasks.filter(t => t.status === 'COMPLETED').length;
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  // Recent tasks (last 5)
  const recentTasks = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <AppLayout title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'} 👋`} subtitle={org?.name || ''}>
      <Alert type="error" message={error} />

      <div className="stats-grid">
        <StatCard icon={<Users size={20} />}     label="Total Employees" value={employees.length} color="blue" />
        <StatCard icon={<CheckSquare size={20} />} label="Total Tasks"   value={tasks.length}     color="violet" />
        <StatCard icon={<Clock size={20} />}     label="Pending"         value={pending}          color="amber" />
        <StatCard icon={<Activity size={20} />}  label="In Progress"     value={inProgress}       color="cyan" />
        <StatCard icon={<TrendingUp size={20} />} label="Completed"      value={completed}        color="green" />
      </div>

      {/* Progress */}
      {tasks.length > 0 && (
        <div className="card mb-6">
          <div className="card-title">Task Completion</div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm text-muted">{completed} of {tasks.length} tasks completed</span>
            <span style={{ color: 'var(--color-success)', fontWeight: 600, fontSize: 13 }}>{pct}%</span>
          </div>
          <div className="progress-bar-wrap">
            <div className="progress-bar-fill green" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Recent Tasks</span>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/org/tasks')}>
            View All
          </button>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Task</th><th>Status</th><th>Due Date</th><th>Created</th></tr>
          </thead>
          <tbody>
            {recentTasks.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No tasks yet. <button className="auth-link" style={{ cursor:'pointer', background:'none', border:'none' }} onClick={() => navigate('/org/tasks')}>Create one →</button>
                </td>
              </tr>
            ) : (
              recentTasks.map(t => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.title}</td>
                  <td><TaskBadge status={t.status} /></td>
                  <td>{formatDate(t.dueDate)}</td>
                  <td>{formatDate(t.createdAt)}</td>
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
