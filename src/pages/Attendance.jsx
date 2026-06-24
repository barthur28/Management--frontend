import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Save, Users } from 'lucide-react';
import api from '../api';

const CLASSES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'JHS 1', 'JHS 2', 'JHS 3'];

const Attendance = () => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedClass, setSelectedClass] = useState(CLASSES[0]);
  const [selectedTerm, setSelectedTerm] = useState('Term 1');
  const [selectedDate, setSelectedDate] = useState(today);
  const [students, setStudents] = useState([]);
  const [register, setRegister] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [todaySummary, setTodaySummary] = useState(null);

  useEffect(() => {
    api.get('/students').then(({ data }) => {
      const filtered = data.filter(s => s.class === selectedClass);
      setStudents(filtered);
      const init = {};
      filtered.forEach(s => { init[s.id] = 'Present'; });
      setRegister(init);
    });
  }, [selectedClass]);

  useEffect(() => {
    // Load existing attendance for this date + class
    api.get(`/attendance?date=${selectedDate}&class=${encodeURIComponent(selectedClass)}&term=${selectedTerm}`)
      .then(({ data }) => {
        if (data.length > 0) {
          const loaded = {};
          data.forEach(r => { loaded[r.student_id] = r.status; });
          setRegister(prev => ({ ...prev, ...loaded }));
        }
      }).catch(() => { });

    api.get(`/attendance/today-summary?term=${selectedTerm}`)
      .then(({ data }) => setTodaySummary(data))
      .catch(() => { });
  }, [selectedDate, selectedClass, selectedTerm]);

  const setStatus = (id, status) => setRegister(prev => ({ ...prev, [id]: status }));

  const handleSave = async () => {
    setSaving(true);
    const records = students.map(s => ({
      student_id: s.id,
      date: selectedDate,
      class: selectedClass,
      status: register[s.id] || 'Present',
    }));
    try {
      await api.post('/attendance/bulk', { records, recorded_by: 'Admin', term: selectedTerm });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert('Failed to save attendance');
    }
    setSaving(false);
  };

  const counts = students.reduce((acc, s) => {
    const st = register[s.id] || 'Present';
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const StatusBtn = ({ id, status, label, icon, color }) => (
    <button
      onClick={() => setStatus(id, status)}
      style={{
        padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderRadius: '8px', border: 'none',
        cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem',
        background: register[id] === status ? color : 'var(--border-color)',
        color: register[id] === status ? '#fff' : 'var(--text-muted)',
        transition: 'all 0.2s',
      }}
    >
      {icon} {label}
    </button>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Daily Register</span>
          <h1 className="page-header-title">Attendance Management</h1>
          <p className="page-header-copy">Mark daily attendance for each class. Records are saved per student per date and used to calculate termly attendance percentages.</p>
        </div>
      </div>

      {/* Summary Strip */}
      {todaySummary && (
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))', color: '#fff', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div><div style={{ fontSize: '0.8rem', opacity: 0.85 }}>TODAY'S ATTENDANCE</div><div style={{ fontSize: '2rem', fontWeight: '700' }}>{todaySummary.percentage}%</div></div>
            <div><div style={{ fontSize: '0.8rem', opacity: 0.85 }}>PRESENT</div><div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{todaySummary.present}</div></div>
            <div><div style={{ fontSize: '0.8rem', opacity: 0.85 }}>TOTAL RECORDED</div><div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{todaySummary.total}</div></div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="card" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '160px' }}>
          <label>Class / Form</label>
          <select className="input-field" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            {CLASSES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '130px' }}>
          <label>Term</label>
          <select className="input-field" value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)}>
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
        </div>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '160px' }}>
          <label>Date</label>
          <input type="date" className="input-field" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Save size={16} /> {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Register'}
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Present', key: 'Present', color: '#10B981' },
          { label: 'Absent', key: 'Absent', color: '#EF4444' },
          { label: 'Late', key: 'Late', color: '#F59E0B' },
        ].map(s => (
          <div key={s.key} className="card" style={{ flex: 1, minWidth: '120px', padding: '1rem', margin: 0, borderTop: `4px solid ${s.color}` }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: s.color }}>{counts[s.key] || 0}</div>
          </div>
        ))}
      </div>

      {/* Register Table */}
      <div className="card panel-card table-card" style={{ margin: 0 }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={18} style={{ color: 'var(--primary-color)' }} />
          <strong>{selectedClass} — {new Date(selectedDate + 'T00:00:00').toDateString()}</strong>
          <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{students.length} students</span>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>#</th><th>Student</th><th>Mark Attendance</th></tr></thead>
            <tbody>
              {students.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No students enrolled in {selectedClass}</td></tr>
              )}
              {students.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>{i + 1}</td>
                  <td style={{ fontWeight: '500' }}>{s.first_name} {s.last_name}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <StatusBtn id={s.id} status="Present" label="Present" icon={<CheckCircle size={13} />} color="#10B981" />
                      <StatusBtn id={s.id} status="Absent" label="Absent" icon={<XCircle size={13} />} color="#EF4444" />
                      <StatusBtn id={s.id} status="Late" label="Late" icon={<Clock size={13} />} color="#F59E0B" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
