import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import api from '../api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [1, 2, 'BREAK', 3, 'SBA', 'LUNCH', 4, 5];
const PERIOD_TIMES = [
  '8:00–9:10',
  '9:10–10:20',
  '10:20–10:50',
  '10:50–12:00',
  '12:00–12:30',
  '12:30–1:10',
  '1:10–2:20',
  '2:20–3:00'
];
const CLASSES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'JHS 1', 'JHS 2', 'JHS 3'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'ICT', 'French', 'R.M.E', 'Creative Arts', 'History', 'Ghanaian Language', 'Physical Education', '---'];

const Timetable = () => {
  const [selectedClass, setSelectedClass] = useState(CLASSES[0]);
  const [grid, setGrid] = useState({}); // { "Monday-1": { subject, teacher, id } }
  const [editing, setEditing] = useState(null); // { day, period }
  const [editForm, setEditForm] = useState({ subject: '', teacher: '' });
  const [staffList, setStaffList] = useState([]);

  const fetchTimetable = () => {
    api.get(`/timetable?class=${encodeURIComponent(selectedClass)}`).then(({ data }) => {
      const g = {};
      data.forEach(s => { g[`${s.day}-${s.period}`] = s; });
      setGrid(g);
    });
  };

  useEffect(() => {
    api.get('/staff').then(({ data }) => setStaffList(data.filter(s => s.role === 'teaching')));
  }, []);

  useEffect(() => { fetchTimetable(); }, [selectedClass]);

  const handleCellClick = (day, period) => {
    const key = `${day}-${period}`;
    const existing = grid[key];
    setEditing({ day, period });
    setEditForm({ subject: existing?.subject || '', teacher: existing?.teacher || '' });
  };

  const handleSave = async () => {
    await api.post('/timetable', {
      class: selectedClass,
      day: editing.day,
      period: editing.period,
      subject: editForm.subject,
      teacher: editForm.teacher,
    });
    setEditing(null);
    fetchTimetable();
  };

  const handleDelete = async (day, period) => {
    const key = `${day}-${period}`;
    const slot = grid[key];
    if (slot?.id) {
      await api.delete(`/timetable/${slot.id}`);
      fetchTimetable();
    }
    setEditing(null);
  };

  const SUBJECT_COLORS = {
    'Mathematics': '#3B82F6', 'English Language': '#8B5CF6', 'Integrated Science': '#10B981',
    'Social Studies': '#F59E0B', 'ICT': '#06B6D4', 'French': '#EC4899',
    'R.M.E': '#F97316', 'Creative Arts': '#6366F1', 'History': '#84CC16',
    'Physical Education': '#14B8A6', 'Ghanaian Language': '#EF4444',
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Schedule</span>
          <h1 className="page-header-title">Class Timetable</h1>
          <p className="page-header-copy">Build and manage weekly class schedules. Click any cell to assign a subject and teacher to that period.</p>
        </div>
      </div>

      {/* Class Selector */}
      <div className="card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Select Class:</span>
        {CLASSES.map(c => (
          <button key={c} onClick={() => setSelectedClass(c)} className="btn"
            style={{ padding: '0.45rem 1rem', fontSize: '0.875rem', background: selectedClass === c ? 'var(--primary-color)' : 'transparent', color: selectedClass === c ? '#fff' : 'var(--text-main)', border: selectedClass === c ? 'none' : '1px solid var(--border-color)' }}>
            {c}
          </button>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card panel-card" style={{ width: '400px', position: 'relative', borderTop: '4px solid var(--primary-color)' }}>
            <h3 className="section-title">{editing.day} — Period {editing.period}</h3>
            <div className="input-group">
              <label>Subject</label>
              <select className="input-field" value={editForm.subject} onChange={e => setEditForm({ ...editForm, subject: e.target.value })}>
                <option value="">-- Empty --</option>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Teacher</label>
              <select className="input-field" value={editForm.teacher} onChange={e => setEditForm({ ...editForm, teacher: e.target.value })}>
                <option value="">-- Not assigned --</option>
                {staffList.map(s => <option key={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button className="btn btn-primary" onClick={handleSave} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}><Save size={14} /> Save</button>
              <button className="btn btn-danger" onClick={() => handleDelete(editing.day, editing.period)} style={{ flex: 0.5 }}><Trash2 size={14} /></button>
              <button className="btn btn-secondary" onClick={() => setEditing(null)} style={{ flex: 0.5 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Timetable Grid */}
      <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '4px', minWidth: '800px' }}>
          <thead>
            <tr>
              <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)', width: '120px' }}>Period / Time</th>
              {DAYS.map(d => (
                <th key={d} style={{ padding: '0.75rem', textAlign: 'center', background: 'var(--primary-color)', color: '#fff', borderRadius: '8px', fontSize: '0.85rem' }}>{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIODS.map((p, idx) => {
              const label = typeof p === 'number' ? `Period ${p}` : p;
              const isBreak = typeof p === 'string';

              return (
                <tr key={idx}>
                  <td style={{ padding: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                    <div style={{ color: isBreak ? 'var(--accent-color)' : 'inherit' }}>{label}</div>
                    <div style={{ fontWeight: '400' }}>{PERIOD_TIMES[idx]}</div>
                  </td>
                  {DAYS.map(day => {
                    const key = `${day}-${p}`;
                    const slot = grid[key];
                    const color = slot?.subject ? (SUBJECT_COLORS[slot.subject] || '#6B7280') : null;
                    if (isBreak) return (
                      <td key={day} style={{ padding: '0.4rem', textAlign: 'center' }}>
                        <div style={{ background: '#F3F4F6', borderRadius: '8px', padding: '0.5rem', fontSize: '0.75rem', color: '#9CA3AF', fontWeight: '600' }}>
                          {PERIOD_TIMES[idx]}
                        </div>
                      </td>
                    );
                    return (
                      <td key={day} style={{ padding: '0.4rem' }}>
                        <button onClick={() => handleCellClick(day, p)} style={{
                          width: '100%', padding: '0.6rem 0.5rem', borderRadius: '8px', border: '2px dashed',
                          borderColor: slot ? 'transparent' : 'var(--border-color)',
                          background: slot ? `${color}18` : 'transparent',
                          cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                        }}>
                          {slot ? (
                            <>
                              <div style={{ fontSize: '0.78rem', fontWeight: '700', color }}>{slot.subject}</div>
                              {slot.teacher && <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{slot.teacher}</div>}
                            </>
                          ) : (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>+ Add</div>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Timetable;
