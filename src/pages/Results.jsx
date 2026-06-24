import React, { useState, useEffect } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import api from '../api';

const CLASSES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'JHS 1', 'JHS 2', 'JHS 3'];
const TERMS = ['Term 1', 'Term 2', 'Term 3'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'ICT', 'French', 'R.M.E', 'Creative Arts', 'History', 'Ghanaian Language'];

const gradeFromScore = (score) => {
  if (score >= 80) return { grade: 'A1', remark: 'Excellent', point: 1 };
  if (score >= 70) return { grade: 'B2', remark: 'Very Good', point: 2 };
  if (score >= 65) return { grade: 'B3', remark: 'Good', point: 3 };
  if (score >= 60) return { grade: 'C4', remark: 'Credit', point: 4 };
  if (score >= 55) return { grade: 'C5', remark: 'Credit', point: 5 };
  if (score >= 50) return { grade: 'C6', remark: 'Credit', point: 6 };
  if (score >= 45) return { grade: 'D7', remark: 'Pass', point: 7 };
  if (score >= 40) return { grade: 'E8', remark: 'Pass', point: 8 };
  return { grade: 'F9', remark: 'Fail', point: 9 };
};

const Results = () => {
  const currentYear = new Date().getFullYear();
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [filterClass, setFilterClass] = useState('JHS 1');
  const [filterTerm, setFilterTerm] = useState('Term 1');
  const [filterYear, setFilterYear] = useState('2023/2024');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    student_id: '', subject: SUBJECTS[0], term: 'Term 1',
    academic_year: String(currentYear), class: 'JHS 1', score: ''
  });

  const fetchResults = () => {
    api.get(`/results?class=${encodeURIComponent(filterClass)}&term=${encodeURIComponent(filterTerm)}&academic_year=${filterYear}`)
      .then(({ data }) => setResults(data));
  };

  useEffect(() => {
    api.get('/students').then(({ data }) => setStudents(data));
  }, []);

  useEffect(() => { fetchResults(); }, [filterClass, filterTerm, filterYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/results', form);
    setShowForm(false);
    setForm({ student_id: '', subject: SUBJECTS[0], term: 'Term 1', academic_year: String(currentYear), class: 'JHS 1', score: '' });
    fetchResults();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this result?')) {
      await api.delete(`/results/${id}`);
      fetchResults();
    }
  };

  // Group results by student for report-card view
  const grouped = results.reduce((acc, r) => {
    const key = `${r.student_id}`;
    if (!acc[key]) acc[key] = { name: `${r.first_name} ${r.last_name}`, class: r.class, scores: [] };
    acc[key].scores.push(r);
    return acc;
  }, {});

  const printReportCard = (studentData) => {
    const coreSubjects = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies'];
    const scores = studentData.scores.map(s => ({ ...s, pt: gradeFromScore(s.score).point }));
    const cores = scores.filter(s => coreSubjects.includes(s.subject));
    const others = scores.filter(s => !coreSubjects.includes(s.subject)).sort((a, b) => a.pt - b.pt);

    let aggregate = 'N/A';
    if (cores.length === 4 && others.length >= 2) {
      aggregate = cores.reduce((a, b) => a + b.pt, 0) + others.slice(0, 2).reduce((a, b) => a + b.pt, 0);
    }

    const html = `
      <html><head><title>Report Card</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;max-width:700px;margin:auto}
      h1{text-align:center;color:#006B3F}h3{color:#555}table{width:100%;border-collapse:collapse;margin-top:20px}
      th,td{padding:10px;border:1px solid #ddd;text-align:center}th{background:#006B3F;color:white}
      .grade-pass{color:green;font-weight:bold}.grade-fail{color:red;font-weight:bold}
      .header{display:flex;justify-content:space-between;margin-bottom:20px;padding-bottom:15px;border-bottom:2px solid #006B3F}
      .footer{margin-top:40px;display:flex;justify-content:space-between;border-top:1px solid #eee;padding-top:20px}
      .aggregate{font-size:1.5rem;font-weight:bold;color:#006B3F;border:3px solid #006B3F;padding:10px;display:inline-block}
      </style></head><body>
      <h1>EMIS School — Termly Report</h1>
      <div class="header"><div><strong>Student:</strong> ${studentData.name}<br/><strong>Class:</strong> ${studentData.class}</div>
      <div><strong>Term:</strong> ${filterTerm}<br/><strong>Year:</strong> ${filterYear}</div></div>
      <table><thead><tr><th>Subject</th><th>Score (%)</th><th>Grade</th><th>Remark</th></tr></thead><tbody>
      ${studentData.scores.map(s => {
      const g = gradeFromScore(s.score);
      return `<tr><td>${s.subject}</td><td>${s.score}</td>
        <td class="${g.grade === 'F9' ? 'grade-fail' : 'grade-pass'}">${g.grade}</td>
        <td>${g.remark}</td></tr>`;
    }).join('')}
      </tbody></table>
      <div style="text-align:right;margin-top:20px">
        <div class="aggregate">AGGREGATE: ${aggregate}</div>
      </div>
      <div class="footer">
        <div>Class Teacher's Signature: _________________</div>
        <div>Headmaster's Signature: _________________</div>
      </div>
      <p style="margin-top:30px;text-align:center;color:#999;font-size:0.8rem">Printed on ${new Date().toDateString()}</p>
      </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.print();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Academics</span>
          <h1 className="page-header-title">Examination Results</h1>
          <p className="page-header-copy">Enter BECE/WASSCE mock scores and class test results. Auto-calculates Ghanaian grades (A1–F9) and generates printable report cards.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '130px' }}>
          <label>Class</label>
          <select className="input-field" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
            {CLASSES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '120px' }}>
          <label>Term</label>
          <select className="input-field" value={filterTerm} onChange={e => setFilterTerm(e.target.value)}>
            {TERMS.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '100px' }}>
          <label>Academic Year</label>
          <select className="input-field" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
            <option>2023/2024</option>
            <option>2024/2025</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={16} /> Add Result
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card panel-card" style={{ borderTop: '4px solid var(--primary-color)' }}>
          <h3 className="section-title">Enter New Result</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="input-group">
              <label>Student</label>
              <select className="input-field" value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })} required>
                <option value="">Select student…</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.class})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Subject</label>
              <select className="input-field" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Class/Level</label>
              <select className="input-field" value={form.class} onChange={e => setForm({ ...form, class: e.target.value })}>
                {CLASSES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Term</label>
              <select className="input-field" value={form.term} onChange={e => setForm({ ...form, term: e.target.value })}>
                {TERMS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Score (%)</label>
              <input type="number" className="input-field" min="0" max="100" step="0.5" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} required />
            </div>
            <div className="input-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Result</button>
            </div>
          </form>
        </div>
      )}

      {/* Results grouped by student */}
      {Object.entries(grouped).map(([sid, sData]) => {
        const avg = sData.scores.reduce((a, r) => a + r.score, 0) / sData.scores.length;
        const overallGrade = gradeFromScore(avg);
        return (
          <div key={sid} className="card panel-card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h3 style={{ fontWeight: '700', fontSize: '1.1rem' }}>{sData.name}</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{sData.class} — {filterTerm} {filterYear}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', padding: '0.3rem 0.8rem', borderRadius: '999px', background: overallGrade.grade === 'F9' ? '#FEE2E2' : '#D1FAE5', color: overallGrade.grade === 'F9' ? '#DC2626' : '#059669' }}>
                  Avg: {avg.toFixed(1)}% — {overallGrade.grade}
                </span>
                <button className="btn btn-secondary" onClick={() => printReportCard(sData)} style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Printer size={14} /> Print Card
                </button>
              </div>
            </div>
            <div className="table-container">
              <table>
                <thead><tr><th>Subject</th><th>Score (%)</th><th>Grade</th><th>Remark</th><th>Action</th></tr></thead>
                <tbody>
                  {sData.scores.map(r => {
                    const g = gradeFromScore(r.score);
                    return (
                      <tr key={r.id}>
                        <td style={{ fontWeight: '500' }}>{r.subject}</td>
                        <td>{r.score}</td>
                        <td><span className="badge" style={{ background: g.grade === 'F9' ? '#FEE2E2' : '#D1FAE5', color: g.grade === 'F9' ? '#DC2626' : '#059669' }}>{g.grade}</span></td>
                        <td style={{ color: 'var(--text-muted)' }}>{g.remark}</td>
                        <td><button className="btn" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--border-color)', color: '#EF4444', cursor: 'pointer' }} onClick={() => handleDelete(r.id)}><Trash2 size={13} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
      {Object.keys(grouped).length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No results found for {filterClass}, {filterTerm} {filterYear}. Add some above.</div>}
    </div>
  );
};

export default Results;
