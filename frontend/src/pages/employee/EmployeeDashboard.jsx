import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { taskService } from '../../services/services';
import { useAuth } from '../../context/AuthContext';
import { PageLoader, Alert, TaskBadge, formatDate } from '../../components/common/Common';
import { ClipboardList, Clock, Activity, CheckCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    taskService.getAll()
      .then(res => setTasks(res.data))
      .catch(() => setError('Failed to load your assigned tasks'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout title="Employee Workspace"><PageLoader /></AppLayout>;

  const pending    = tasks.filter(t => t.status === 'PENDING').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const completed  = tasks.filter(t => t.status === 'COMPLETED').length;
  const total      = tasks.length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const urgentTasks = tasks
    .filter(t => t.status !== 'COMPLETED')
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    })
    .slice(0, 4);

  return (
    <AppLayout
      title={`Hi, ${user?.name?.split(' ')[0] || 'Team Member'} 👋`}
      subtitle="Here is your personal task summary and workspace progress"
    >
      <Alert type="error" message={error} />

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card violet">
          <div className="stat-icon violet"><ClipboardList size={20} /></div>
          <div className="stat-value">{total}</div>
          <div className="stat-label">Assigned Tasks</div>
        </div>

        <div className="stat-card amber">
          <div className="stat-icon amber"><Clock size={20} /></div>
          <div className="stat-value">{pending}</div>
          <div className="stat-label">Pending Action</div>
        </div>

        <div className="stat-card cyan">
          <div className="stat-icon cyan"><Activity size={20} /></div>
          <div className="stat-value">{inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon green"><CheckCircle size={20} /></div>
          <div className="stat-value">{completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="card mb-6">
          <div className="card-title flex justify-between items-center">
            <span>Overall Completion</span>
            <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{completionRate}%</span>
          </div>
          <div className="progress-bar-wrap mb-2">
            <div className="progress-bar-fill green" style={{ width: `${completionRate}%` }} />
          </div>
          <span className="text-sm text-muted">{completed} of {total} assigned tasks completed</span>
        </div>
      )}

      {/* Actionable Tasks */}
      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Active Work Items ({urgentTasks.length})</span>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/employee/tasks')}>
            Open Task Board <ArrowRight size={13} />
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {urgentTasks.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  🎉 All assigned tasks are completed or no tasks assigned!
                </td>
              </tr>
            ) : (
              urgentTasks.map(t => (
                <tr key={t.id}>
                  <td>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{t.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.description}
                    </div>
                  </td>
                  <td><TaskBadge status={t.status} /></td>
                  <td>{formatDate(t.dueDate)}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => navigate('/employee/tasks')}>
                      Update Task
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
