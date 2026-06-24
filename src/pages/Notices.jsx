import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Bell, AlertTriangle, BookOpen, DollarSign } from 'lucide-react';
import api from '../api';

const CATEGORIES = ['All', 'General', 'Urgent', 'Academic', 'Financial'];
const CATEGORY_STYLES = {
  General:   { bg: '#EFF6FF', color: '#3B82F6', icon: <Bell size={16} /> },
  Urgent:    { bg: '#FEF2F2', color: '#EF4444', icon: <AlertTriangle size={16} /> },
  Academic:  { bg: '#F0FDF4', color: '#10B981', icon: <BookOpen size={16} /> },
  Financial: { bg: '#FFFBEB', color: '#F59E0B', icon: <DollarSign size={16} /> },
};

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', category: 'General', author: 'Admin' });

  const fetchNotices = () => {
    api.get(`/notices${filter !== 'All' ? `?category=${filter}` : ''}`)
      .then(({ data }) => setNotices(data));
  };

  useEffect(() => { fetchNotices(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/notices', form);
    setShowForm(false);
    setForm({ title: '', body: '', category: 'General', author: 'Admin' });
    fetchNotices();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this notice?')) {
      await api.delete(`/notices/${id}`);
      fetchNotices();
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Announcements</span>
          <h1 className="page-header-title">School Notices Board</h1>
          <p className="page-header-copy">Post and manage school announcements. Categorize notices as General, Urgent, Academic or Financial.</p>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flex: 1 }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setFilter(c)} className="btn"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', background: filter === c ? 'var(--primary-color)' : 'transparent', color: filter === c ? '#fff' : 'var(--text-main)', border: filter === c ? 'none' : '1px solid var(--border-color)' }}>
              {c}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={16} /> Post Notice
        </button>
      </div>

      {showForm && (
        <div className="card panel-card" style={{ borderTop: '4px solid var(--primary-color)' }}>
          <h3 className="section-title">New Notice</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group" style={{ margin: 0 }}>
                <label>Title</label>
                <input className="input-field" type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="input-group" style={{ margin: 0 }}>
                <label>Category</label>
                <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {['General', 'Urgent', 'Academic', 'Financial'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="input-group" style={{ margin: 0 }}>
              <label>Author</label>
              <input className="input-field" type="text" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} />
            </div>
            <div className="input-group" style={{ margin: 0 }}>
              <label>Message</label>
              <textarea className="input-field" rows={4} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} required style={{ resize: 'vertical' }} />
            </div>
            <div style={{ textAlign: 'right' }}>
              <button type="submit" className="btn btn-primary">Post Notice</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem', marginTop: '0.5rem' }}>
        {notices.map(n => {
          const style = CATEGORY_STYLES[n.category] || CATEGORY_STYLES.General;
          return (
            <div key={n.id} className="card" style={{ margin: 0, borderLeft: `4px solid ${style.color}`, borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '999px', background: style.bg, color: style.color, fontSize: '0.75rem', fontWeight: '700' }}>
                  {style.icon} {n.category}
                </span>
                <button onClick={() => handleDelete(n.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 style={{ fontWeight: '700', marginBottom: '0.5rem', fontSize: '1rem' }}>{n.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '1.6' }}>{n.body}</p>
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>By {n.author}</span>
                <span>{new Date(n.created_at).toLocaleDateString('en-GH')}</span>
              </div>
            </div>
          );
        })}
      </div>
      {notices.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem', marginTop: '1rem' }}>No notices yet. Click "Post Notice" to add one.</div>}
    </div>
  );
};

export default Notices;
