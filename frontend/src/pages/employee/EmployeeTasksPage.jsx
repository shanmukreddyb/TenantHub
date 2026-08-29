import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { taskService } from '../../services/services';
import { PageLoader, Alert, TaskBadge, formatDate, getErrorMsg } from '../../components/common/Common';
import { PlayCircle, CheckCircle2, RotateCcw, ExternalLink, MessageSquare, Loader2, Calendar, FileText } from 'lucide-react';

export default function EmployeeTasksPage() {
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [filter, setFilter]       = useState('ALL');
  const [search, setSearch]       = useState('');

  // Update/Submit Dialog Modal
  const [selectedTask, setSelected] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [notes, setNotes]         = useState('');
  const [link, setLink]           = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const load = async () => {
    try {
      const res = await taskService.getAll();
      setTasks(res.data);
    } catch {
      setError('Failed to load your assigned tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openUpdateModal = (task, newStatus) => {
    setSelected(task);
    setTargetStatus(newStatus || task.status);
    setNotes(task.submissionNotes || '');
    setLink(task.submissionLink || '');
    setModalError('');
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');
    try {
      const payload = {
        status: targetStatus,
        submissionNotes: notes,
        submissionLink: link,
      };
      const res = await taskService.update(selectedTask.id, payload);
      setTasks(prev => prev.map(t => t.id === selectedTask.id ? res.data : t));
      setSelected(null);
      flash(`Task status updated to ${targetStatus}`);
    } catch (err) {
      setModalError(getErrorMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const filtered = tasks.filter(t => {
    const matchStatus = filter === 'ALL' || t.status === filter;
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  if (loading) return <AppLayout title="My Tasks"><PageLoader /></AppLayout>;

  return (
    <AppLayout
      title="My Assigned Tasks"
      subtitle="View, work on, and submit deliverables for your assigned work items"
    >
      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      {/* Filter and Search Bar */}
      <div className="table-card mb-6" style={{ padding: 16 }}>
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex gap-2">
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map(st => (
              <button
                key={st}
                className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(st)}
              >
                {st === 'ALL' ? 'All Tasks' : st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <input
            className="table-search"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
        </div>
      </div>

      {/* Tasks Cards Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          {search || filter !== 'ALL' ? 'No tasks match your criteria' : 'No tasks currently assigned to you.'}
        </div>
      ) : (
        <div className="task-grid">
          {filtered.map(task => (
            <div key={task.id} className="task-card flex flex-col justify-between">
              <div>
                <div className="task-card-header">
                  <div className="task-card-title">{task.title}</div>
                  <TaskBadge status={task.status} />
                </div>

                <div className="task-card-desc" title={task.description}>
                  {task.description}
                </div>

                <div className="task-card-meta mb-4">
                  <div className="task-meta-item">
                    <Calendar size={13} />
                    <span>Due: {formatDate(task.dueDate)}</span>
                  </div>
                </div>

                {/* Existing Submission Info */}
                {(task.submissionNotes || task.submissionLink) && (
                  <div style={{ background: 'var(--color-surface-2)', padding: 12, borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
                    {task.submissionNotes && (
                      <div className="text-sm" style={{ marginBottom: 6 }}>
                        <span className="text-muted font-semibold">Notes: </span>
                        <span>{task.submissionNotes}</span>
                      </div>
                    )}
                    {task.submissionLink && (
                      <div className="text-sm">
                        <span className="text-muted font-semibold">Link: </span>
                        <a href={task.submissionLink} target="_blank" rel="noreferrer" className="auth-link">
                          {task.submissionLink}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 14 }}>
                {task.status === 'PENDING' && (
                  <button
                    className="btn btn-primary btn-sm w-full"
                    onClick={() => openUpdateModal(task, 'IN_PROGRESS')}
                  >
                    <PlayCircle size={14} /> Start Working
                  </button>
                )}

                {task.status === 'IN_PROGRESS' && (
                  <>
                    <button
                      className="btn btn-success btn-sm w-full"
                      onClick={() => openUpdateModal(task, 'COMPLETED')}
                    >
                      <CheckCircle2 size={14} /> Complete & Submit
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openUpdateModal(task, 'IN_PROGRESS')}
                      title="Update notes or links"
                    >
                      <FileText size={14} />
                    </button>
                  </>
                )}

                {task.status === 'COMPLETED' && (
                  <button
                    className="btn btn-secondary btn-sm w-full"
                    onClick={() => openUpdateModal(task, 'COMPLETED')}
                  >
                    <FileText size={14} /> Edit Submission
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Status / Submission Modal ───────────────────── */}
      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Update Task Progress</div>
            <div className="modal-subtitle">{selectedTask.title}</div>
            <Alert type="error" message={modalError} />

            <form onSubmit={handleStatusSubmit}>
              <div className="form-group">
                <label className="form-label">Task Status</label>
                <select
                  className="form-select"
                  value={targetStatus}
                  onChange={e => setTargetStatus(e.target.value)}
                  required
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Submission Notes</label>
                <textarea
                  className="form-textarea"
                  placeholder="Summarize the work done, updates, or details for your organization admin..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Deliverable URL / Link (Optional)</label>
                <input
                  className="form-input"
                  type="url"
                  placeholder="https://github.com/... or https://figma.com/..."
                  value={link}
                  onChange={e => setLink(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <><Loader2 size={14} className="spin" /> Updating...</> : 'Save & Update Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
