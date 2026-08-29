import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { employeeService } from '../../services/services';
import { PageLoader, Alert, ConfirmDialog, formatDate, getErrorMsg } from '../../components/common/Common';
import { UserPlus, Pencil, Trash2, Loader2 } from 'lucide-react';

const EMPTY_FORM = { name: '', email: '', password: '' };
const EMPTY_EDIT = { name: '', password: '' };

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [search, setSearch]       = useState('');

  // Add modal
  const [showAdd, setShowAdd]     = useState(false);
  const [addForm, setAddForm]     = useState(EMPTY_FORM);
  const [addLoading, setAddLoad]  = useState(false);
  const [addError, setAddError]   = useState('');

  // Edit modal
  const [editing, setEditing]     = useState(null);
  const [editForm, setEditForm]   = useState(EMPTY_EDIT);
  const [editLoading, setEditLoad]= useState(false);
  const [editError, setEditError] = useState('');

  // Delete confirm
  const [deleting, setDeleting]   = useState(null);
  const [delLoad, setDelLoad]     = useState(false);

  const load = async () => {
    try {
      const res = await employeeService.getAll();
      setEmployees(res.data);
    } catch { setError('Failed to load employees'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // ── Add employee ────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setAddLoad(true); setAddError('');
    try {
      const res = await employeeService.create(addForm);
      setEmployees(prev => [...prev, res.data]);
      setShowAdd(false); setAddForm(EMPTY_FORM);
      flash('Employee added successfully');
    } catch (e) { setAddError(getErrorMsg(e)); }
    finally { setAddLoad(false); }
  };

  // ── Edit employee ───────────────────────────────────────
  const openEdit = (emp) => {
    setEditing(emp);
    setEditForm({ name: emp.name, password: '' });
    setEditError('');
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditLoad(true); setEditError('');
    try {
      const payload = { name: editForm.name };
      if (editForm.password) payload.password = editForm.password;
      const res = await employeeService.update(editing.id, payload);
      setEmployees(prev => prev.map(emp => emp.id === editing.id ? res.data : emp));
      setEditing(null);
      flash('Employee updated');
    } catch (e) { setEditError(getErrorMsg(e)); }
    finally { setEditLoad(false); }
  };

  // ── Delete employee ─────────────────────────────────────
  const handleDelete = async () => {
    setDelLoad(true);
    try {
      await employeeService.delete(deleting.id);
      setEmployees(prev => prev.filter(e => e.id !== deleting.id));
      setDeleting(null);
      flash('Employee removed');
    } catch { setError('Failed to delete employee'); }
    finally { setDelLoad(false); }
  };

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 4000); };

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AppLayout title="Employees"><PageLoader /></AppLayout>;

  return (
    <AppLayout
      title="Employees"
      subtitle="Manage your organization's team members"
      actions={
        <button className="btn btn-primary" onClick={() => { setShowAdd(true); setAddError(''); }}>
          <UserPlus size={16} /> Add Employee
        </button>
      }
    >
      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Team Members ({employees.length})</span>
          <input
            className="table-search"
            placeholder="Search employees..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Email</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {search ? 'No employees match your search' : 'No employees yet. Add your first team member!'}
                </td>
              </tr>
            ) : (
              filtered.map(emp => {
                const initials = emp.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?';
                return (
                  <tr key={emp.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0
                        }}>{initials}</div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{emp.name}</span>
                      </div>
                    </td>
                    <td>{emp.email}</td>
                    <td>{formatDate(emp.createdAt)}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(emp)}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleting(emp)}>
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add New Employee</div>
            <div className="modal-subtitle">The admin sets the initial password</div>
            <Alert type="error" message={addError} />
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" type="text" value={addForm.name}
                  onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={addForm.email}
                  onChange={e => setAddForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Password</label>
                <input className="form-input" type="password" value={addForm.password}
                  onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Min. 8 characters" required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={addLoading}>
                  {addLoading ? <><Loader2 size={14} /> Adding...</> : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Edit Employee</div>
            <div className="modal-subtitle">{editing.email}</div>
            <Alert type="error" message={editError} />
            <form onSubmit={handleEdit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" type="text" value={editForm.name}
                  onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Reset Password (leave blank to keep current)</label>
                <input className="form-input" type="password" value={editForm.password}
                  onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="New password (optional)" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={editLoading}>
                  {editLoading ? <><Loader2 size={14} /> Saving...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title="Remove Employee"
          message={`Remove ${deleting.name} from your organization? This will not delete their tasks.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
          loading={delLoad}
        />
      )}
    </AppLayout>
  );
}
