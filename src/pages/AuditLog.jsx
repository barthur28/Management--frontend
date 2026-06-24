import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../api';

const ACTION_COLORS = { CREATE: '#10B981', UPDATE: '#3B82F6', DELETE: '#EF4444', LOGIN: '#8B5CF6', PAYMENT: '#F59E0B' };

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/audit?limit=200')
      .then(({ data }) => { setLogs(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Security</span>
          <h1 className="page-header-title">Audit Log</h1>
          <p className="page-header-copy">A read-only record of all system actions — who changed what and when. Essential for financial accountability and administrative oversight.</p>
        </div>
      </div>

      <div className="card panel-card table-card" style={{ margin: 0 }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={18} style={{ color: 'var(--primary-color)' }} />
          <strong>System Activity Log</strong>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{logs.length} events</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Action</th>
                <th>Entity</th>
                <th>ID</th>
                <th>Performed By</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading…</td></tr>}
              {!loading && logs.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No audit events recorded yet. Events will appear here as staff use the system.</td></tr>
              )}
              {logs.map(log => {
                const color = ACTION_COLORS[log.action?.toUpperCase()] || '#6B7280';
                return (
                  <tr key={log.id}>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(log.created_at).toLocaleString('en-GH')}
                    </td>
                    <td>
                      <span style={{ display: 'inline-block', padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700', background: `${color}18`, color }}>
                        {log.action?.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontWeight: '500', textTransform: 'capitalize' }}>{log.entity}</td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '0.8rem' }}>{log.entity_id || '—'}</td>
                    <td>{log.performed_by}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.details || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLog;
