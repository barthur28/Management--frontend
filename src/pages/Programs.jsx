import React, { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import api from '../api';

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', duration: '' });

  const fetchPrograms = async () => {
    const { data } = await api.get('/programs');
    setPrograms(data);
  };

  useEffect(() => { fetchPrograms(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/programs', form);
    setForm({ name: '', description: '', duration: '' });
    fetchPrograms();
  };

  const handleDelete = async (id) => {
    await api.delete(`/programs/${id}`);
    fetchPrograms();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Programs</span>
          <h1 className="page-header-title">Academic Programs</h1>
          <p className="page-header-copy">Organize your curriculum offerings with a clean program library and easy add/remove controls.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80"
          alt="Academic programs"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem' }}>
        <div className="card panel-card table-card">
          <div style={{ padding: '1.5rem' }}>
            <h2 className="section-title">Program List</h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Duration</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {programs.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: '500' }}>{p.name}</td>
                    <td>{p.description}</td>
                    <td>{p.duration}</td>
                    <td>
                      <button onClick={() => handleDelete(p.id)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {programs.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}><Layers size={40} style={{ opacity: 0.5, marginBottom: '1rem' }}/><br/>No programs available.</div>}
          </div>
        </div>

        <div className="card panel-card" style={{ height: 'fit-content' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 className="section-title">Add Program</h2>
            <p className="text-muted">Create a new academic offering in just a few fields.</p>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Program Name</label>
              <input type="text" className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea className="input-field" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows="3" required></textarea>
            </div>
            <div className="input-group">
              <label>Duration (e.g. 4 Years)</label>
              <input type="text" className="input-field" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary">Add Program</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Programs;
