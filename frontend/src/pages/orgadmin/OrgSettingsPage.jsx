import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { organizationService } from '../../services/services';
import { PageLoader, Alert, formatDate, getErrorMsg } from '../../components/common/Common';
import { Building2, Save, Loader2, Users, CheckSquare, Calendar, Shield } from 'lucide-react';

export default function OrgSettingsPage() {
  const [org, setOrg]         = useState(null);
  const [name, setName]       = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    organizationService.getMe()
      .then(res => {
        setOrg(res.data);
        setName(res.data.name);
      })
      .catch(() => setError('Failed to load organization settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Organization name cannot be empty');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await organizationService.updateMe({ name: name.trim() });
      setOrg(res.data);
      setName(res.data.name);
      setSuccess('Organization profile updated successfully');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(getErrorMsg(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AppLayout title="Organization Settings"><PageLoader /></AppLayout>;

  return (
    <AppLayout title="Organization Settings" subtitle="Manage workspace profile and view tenant details">
      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Edit Org Profile */}
        <div className="card">
          <div className="card-title flex items-center gap-2">
            <Building2 size={18} style={{ color: 'var(--color-primary)' }} />
            <span>Workspace Details</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Organization Name</label>
              <input
                className="form-input"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Acme Corporation"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tenant ID (System Generated)</label>
              <input
                className="form-input"
                type="text"
                value={org?.id || ''}
                readOnly
                disabled
                style={{ opacity: 0.7, cursor: 'not-allowed', fontFamily: 'monospace' }}
              />
            </div>

            <div className="mt-2">
              <button type="submit" className="btn btn-primary" disabled={saving || name === org?.name}>
                {saving ? <><Loader2 size={14} className="spin" /> Saving...</> : <><Save size={14} /> Update Name</>}
              </button>
            </div>
          </form>
        </div>

        {/* Tenant Metadata & Overview */}
        <div className="card">
          <div className="card-title flex items-center gap-2">
            <Shield size={18} style={{ color: 'var(--color-secondary)' }} />
            <span>Workspace Statistics</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
              <span className="flex items-center gap-2 text-muted text-sm">
                <Users size={16} /> Total Team Members
              </span>
              <span className="font-bold text-primary">{org?.employeeCount ?? 0}</span>
            </div>

            <div className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
              <span className="flex items-center gap-2 text-muted text-sm">
                <CheckSquare size={16} /> Total Assigned Tasks
              </span>
              <span className="font-bold text-primary">{org?.taskCount ?? 0}</span>
            </div>

            <div className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
              <span className="flex items-center gap-2 text-muted text-sm">
                <Calendar size={16} /> Created On
              </span>
              <span className="font-semibold text-secondary text-sm">{formatDate(org?.createdAt)}</span>
            </div>

            <div style={{ marginTop: 8, padding: 14, background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              🔒 <strong>Multi-Tenant Isolation Active:</strong> All organization data is isolated and secured at the database layer. No other tenant can query or view your workspace items.
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
