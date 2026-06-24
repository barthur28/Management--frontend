import React, { useState, useEffect } from 'react';
import api from '../api';

const Staff = () => {
  const [staffList, setStaffList] = useState([]);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ name: '', role: 'teaching', subject: '', contact: '' });

  const fetchStaff = async () => {
    const { data } = await api.get('/staff');
    setStaffList(data);
  };

  useEffect(() => { fetchStaff(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/staff', form);
    setForm({ name: '', role: 'teaching', subject: '', contact: '' });
    fetchStaff();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this staff member?")) {
      await api.delete(`/staff/${id}`);
      fetchStaff();
    }
  };

  const filteredStaff = staffList.filter(s => filter === 'All' || s.role === filter);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Staff directory</span>
          <h1 className="page-header-title">Staff Directory</h1>
          <p className="page-header-copy">Add and filter employees while keeping contact details, subjects and roles easy to manage.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1554774853-bd24a60d2a0c?auto=format&fit=crop&w=900&q=80"
          alt="School staff collaboration"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 360px) 1fr', gap: '2rem' }}>
        <div className="card panel-card" style={{ height: 'fit-content' }}>
          <h2 className="section-title">Add Member</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required/>
            </div>
            <div className="input-group">
              <label>Role Category</label>
              <select className="input-field" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                <option value="teaching">Teaching Staff</option>
                <option value="non-teaching">Non-Teaching Staff</option>
              </select>
            </div>
            {form.role === 'teaching' && (
              <div className="input-group">
                <label>Subject</label>
                <input type="text" className="input-field" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required/>
              </div>
            )}
            <div className="input-group">
              <label>Contact Info</label>
              <input type="text" className="input-field" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} required/>
            </div>
            <button type="submit" className="btn btn-primary">Add Staff</button>
          </form>
        </div>

        <div className="card panel-card table-card">
          <div style={{ padding: '1.5rem', marginBottom: '0.75rem' }}>
            <div className="flex-between" style={{ alignItems: 'center' }}>
              <h2 className="section-title">Employees</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['All', 'teaching', 'non-teaching'].map(f => (
                  <button 
                    key={f} 
                    onClick={() => setFilter(f)}
                    className="btn"
                    style={{
                      padding: '0.45rem 0.9rem',
                      fontSize: '0.78rem',
                      textTransform: 'capitalize',
                      background: filter === f ? 'var(--primary-color)' : 'transparent',
                      color: filter === f ? '#fff' : 'var(--text-main)',
                      border: filter === f ? 'none' : '1px solid var(--border-color)'
                    }}
                  >
                    {f === 'All' ? 'All Roles' : f}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Subject</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: '500' }}>{s.name}</td>
                    <td>
                       <span className={`badge ${s.role === 'teaching' ? 'fully-paid' : 'partial'}`} style={{ textTransform: 'capitalize' }}>
                         {s.role}
                       </span>
                    </td>
                    <td>{s.subject || '-'}</td>
                    <td>{s.contact}</td>
                    <td>
                      <button onClick={() => handleDelete(s.id)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredStaff.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No staff members found.</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Staff;
