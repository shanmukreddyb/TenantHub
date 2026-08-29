import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { adminService } from '../../services/services';
import { PageLoader, Alert, ConfirmDialog, formatDate } from '../../components/common/Common';
import { Trash2, Building2 } from 'lucide-react';

export default function OrganizationsPage() {
  const [orgs, setOrgs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');
  const [deleting, setDeleting] = useState(null); // org being deleted
  const [delLoad, setDelLoad] = useState(false);
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const res = await adminService.getOrganizations();
      setOrgs(res.data);
    } catch {
      setError('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    setDelLoad(true);
    try {
      await adminService.deleteOrg(deleting.id);
      setOrgs(prev => prev.filter(o => o.id !== deleting.id));
      setSuccess(`Organization "${deleting.name}" deleted`);
      setDeleting(null);
      setTimeout(() => setSuccess(''), 4000);
    } catch {
      setError('Failed to delete organization');
    } finally {
      setDelLoad(false);
    }
  };

  const filtered = orgs.filter(o =>
    o.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AppLayout title="Organizations"><PageLoader /></AppLayout>;

  return (
    <AppLayout title="Organizations" subtitle="All registered tenant organizations">
      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Organizations ({orgs.length})</span>
          <input
            className="table-search"
            placeholder="Search organizations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Employees</th>
              <th>Tasks</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {search ? 'No organizations found' : 'No organizations yet'}
                </td>
              </tr>
            ) : (
              filtered.map(org => (
                <tr key={org.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: 'var(--color-primary-glow)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--color-primary)'
                      }}>
                        <Building2 size={16} />
                      </div>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{org.name}</span>
                    </div>
                  </td>
                  <td>{org.employeeCount ?? 0}</td>
                  <td>{org.taskCount ?? 0}</td>
                  <td>{formatDate(org.createdAt)}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => setDeleting(org)}
                      title="Delete organization and all its data"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleting && (
        <ConfirmDialog
          title="Delete Organization"
          message={`Delete "${deleting.name}" and ALL its employees and tasks? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
          loading={delLoad}
          danger
        />
      )}
    </AppLayout>
  );
}
