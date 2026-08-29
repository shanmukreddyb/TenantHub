import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { taskService, employeeService } from '../../services/services';
import { PageLoader, Alert, ConfirmDialog, TaskBadge, formatDate, formatDateTime, getErrorMsg } from '../../components/common/Common';
import { Plus, Pencil, Trash2, Loader2, ExternalLink, FileText, CheckCircle } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  description: '',
  assignedTo: '',
  dueDate: '',
};

export default function TasksPage() {
  const [tasks, setTasks]         = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [statusFilter, setFilter] = useState('ALL');
  const [search, setSearch]       = useState('');

  // Add Task Modal
  const [showAdd, setShowAdd]     = useState(false);
  const [addForm, setAddForm]     = useState(EMPTY_FORM);
  const [addLoading, setAddLoad]  = useState(false);
  const [addError, setAddError]   = useState('');

  // Edit Task Modal
  const [editing, setEditing]     = useState(null);
  const [editForm, setEditForm]   = useState({});
  const [editLoading, setEditLoad]= useState(false);
  const [editError, setEditError] = useState('');

  // Details Modal
  const [viewing, setViewing]     = useState(null);

  // Delete Confirm
  const [deleting, setDeleting]   = useState(null);
  const [delLoad, setDelLoad]     = useState(false);

  const load = async () => {
    try {
      const [taskRes, empRes] = await Promise.all([
        taskService.getAll(),
        employeeService.getAll(),
      ]);
      setTasks(taskRes.data);
      setEmployees(empRes.data);
    } catch {
      setError('Failed to load tasks and team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const empMap = Object.fromEntries(employees.map(e => [e.id, e.name]));

  // ── Create Task ──────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!addForm.assignedTo) {
      setAddError('Please assign the task to an employee');
      return;
    }
    setAddLoad(true); setAddError('');
    try {
      const payload = {
        title: addForm.title,
        description: addForm.description,
        assignedTo: addForm.assignedTo,
        dueDate: addForm.dueDate ? new Date(addForm.dueDate).toISOString() : null,
      };
      const res = await taskService.create(payload);
      setTasks(prev => [res.data, ...prev]);
      setShowAdd(false);
      setAddForm(EMPTY_FORM);
      flash('Task created and assigned successfully');
    } catch (e) {
      setAddError(getErrorMsg(e));
    } finally {
      setAddLoad(false);
    }
  };

  // ── Open Edit ────────────────────────────────────────────
  const openEdit = (task) => {
    setEditing(task);
    setEditForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setEditError('');
  };

  // ── Submit Edit ──────────────────────────────────────────
  const handleEdit = async (e) => {
    e.preventDefault();
    setEditLoad(true); setEditError('');
    try {
      const payload = {
        title: editForm.title,
        description: editForm.description,
        assignedTo: editForm.assignedTo,
        status: editForm.status,
        dueDate: editForm.dueDate ? new Date(editForm.dueDate).toISOString() : null,
      };
      const res = await taskService.update(editing.id, payload);
      setTasks(prev => prev.map(t => t.id === editing.id ? res.data : t));
      setEditing(null);
      flash('Task updated successfully');
    } catch (e) {
      setEditError(getErrorMsg(e));
    } finally {
      setEditLoad(false);
    }
  };

  // ── Delete Task ──────────────────────────────────────────
  const handleDelete = async () => {
    setDelLoad(true);
    try {
      await taskService.delete(deleting.id);
      setTasks(prev => prev.filter(t => t.id !== deleting.id));
      setDeleting(null);
      flash('Task deleted');
    } catch {
      setError('Failed to delete task');
    } finally {
      setDelLoad(false);
    }
  };

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const filtered = tasks.filter(t => {
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      (empMap[t.assignedTo] || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  if (loading) return <AppLayout title="Tasks"><PageLoader /></AppLayout>;

  return (
    <AppLayout
      title="Task Management"
      subtitle="Create, assign, and track tasks across your organization"
      actions={
        <button className="btn btn-primary" onClick={() => { setShowAdd(true); setAddError(''); }}>
          <Plus size={16} /> Create Task
        </button>
      }
    >
      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <div className="table-card">
        <div className="table-header">
          <div className="flex items-center gap-3">
            <span className="table-title">All Tasks ({tasks.length})</span>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }}
              value={statusFilter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <input
            className="table-search"
            placeholder="Search title or assignee..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Assigned To</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Submission</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {search || statusFilter !== 'ALL' ? 'No matching tasks' : 'No tasks created yet. Click "Create Task" above.'}
                </td>
              </tr>
            ) : (
              filtered.map(t => (
                <tr key={t.id}>
                  <td>
                    <div
                      style={{ color: 'var(--text-primary)', fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => setViewing(t)}
                    >
                      {t.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.description}
                    </div>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {empMap[t.assignedTo] || t.assignedTo || 'Unassigned'}
                    </span>
                  </td>
                  <td><TaskBadge status={t.status} /></td>
                  <td>{formatDate(t.dueDate)}</td>
                  <td>
                    {t.submissionLink ? (
                      <a
                        href={t.submissionLink}
                        target="_blank"
                        rel="noreferrer"
                        className="auth-link flex items-center gap-1"
                        style={{ fontSize: 12 }}
                      >
                        <ExternalLink size={12} /> Link
                      </a>
                    ) : t.submissionNotes ? (
                      <span style={{ fontSize: 12, color: 'var(--color-info)' }}>Notes</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleting(t)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Create Task Modal ────────────────────────────── */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Create New Task</div>
            <div className="modal-subtitle">Assign a work item to an employee in your organization</div>
            <Alert type="error" message={addError} />
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Design Landing Page Mockups"
                  value={addForm.title}
                  onChange={e => setAddForm(p => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (min. 5 characters)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Provide comprehensive details or requirements for this task..."
                  value={addForm.description}
                  onChange={e => setAddForm(p => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign To Employee</label>
                <select
                  className="form-select"
                  value={addForm.assignedTo}
                  onChange={e => setAddForm(p => ({ ...p, assignedTo: e.target.value }))}
                  required
                >
                  <option value="">-- Select Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Due Date (Optional)</label>
                <input
                  className="form-input"
                  type="date"
                  value={addForm.dueDate}
                  onChange={e => setAddForm(p => ({ ...p, dueDate: e.target.value }))}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={addLoading}>
                  {addLoading ? <><Loader2 size={14} className="spin" /> Creating...</> : 'Create & Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Task Modal ──────────────────────────────── */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Edit Task</div>
            <div className="modal-subtitle">Update task details or reassign</div>
            <Alert type="error" message={editError} />
            <form onSubmit={handleEdit}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  className="form-input"
                  type="text"
                  value={editForm.title}
                  onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={editForm.description}
                  onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select
                  className="form-select"
                  value={editForm.assignedTo}
                  onChange={e => setEditForm(p => ({ ...p, assignedTo: e.target.value }))}
                  required
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={editForm.status}
                  onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  className="form-input"
                  type="date"
                  value={editForm.dueDate}
                  onChange={e => setEditForm(p => ({ ...p, dueDate: e.target.value }))}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={editLoading}>
                  {editLoading ? <><Loader2 size={14} className="spin" /> Saving...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── View Task Details Modal ──────────────────────── */}
      {viewing && (
        <div className="modal-overlay" onClick={() => setViewing(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <TaskBadge status={viewing.status} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Created {formatDate(viewing.createdAt)}</span>
            </div>

            <div className="modal-title">{viewing.title}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '12px 0 20px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {viewing.description}
            </div>

            <div style={{ background: 'var(--color-surface-2)', padding: 16, borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
              <div className="flex justify-between mb-2">
                <span className="text-muted text-sm">Assigned To:</span>
                <span className="text-primary font-semibold text-sm">{empMap[viewing.assignedTo] || viewing.assignedTo}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-muted text-sm">Due Date:</span>
                <span className="text-primary font-semibold text-sm">{formatDate(viewing.dueDate)}</span>
              </div>
              {viewing.submissionNotes && (
                <div style={{ marginTop: 12, borderTop: '1px solid var(--color-border)', paddingTop: 10 }}>
                  <div className="text-muted text-sm font-semibold mb-1">Employee Submission Notes:</div>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{viewing.submissionNotes}</div>
                </div>
              )}
              {viewing.submissionLink && (
                <div style={{ marginTop: 10 }}>
                  <span className="text-muted text-sm font-semibold">Deliverable Link: </span>
                  <a href={viewing.submissionLink} target="_blank" rel="noreferrer" className="auth-link" style={{ fontSize: 13 }}>
                    {viewing.submissionLink}
                  </a>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setViewing(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { const t = viewing; setViewing(null); openEdit(t); }}>
                <Pencil size={14} /> Edit Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ───────────────────────────────── */}
      {deleting && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${deleting.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
          loading={delLoad}
        />
      )}
    </AppLayout>
  );
}
