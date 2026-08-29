import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { adminService } from '../../services/services';
import { PageLoader, Alert, RoleBadge, formatDate } from '../../components/common/Common';

export default function UsersPage() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminService.getUsers()
      .then(res => setUsers(res.data))
      .catch(() => setError('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AppLayout title="All Users"><PageLoader /></AppLayout>;

  return (
    <AppLayout title="All Users" subtitle="Every user registered on the platform">
      <Alert type="error" message={error} />

      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Users ({users.length})</span>
          <input
            className="table-search"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Organization</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {search ? 'No users match your search' : 'No users yet'}
                </td>
              </tr>
            ) : (
              filtered.map(u => {
                const initials = u.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?';
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0
                        }}>{initials}</div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td>{u.organizationId ? (
                      <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>
                        {u.organizationId.slice(-8)}
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)' }}>Platform</span>}</td>
                    <td>{formatDate(u.createdAt)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
