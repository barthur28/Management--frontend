import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../api';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [filter, setFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editStudentId, setEditStudentId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [currency, setCurrency] = useState('GHS');
  const [rates, setRates] = useState({ USD: 1 });

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isAdmin = user?.role === 'admin';

  // Form State
  const [formData, setFormData] = useState({ 
    first_name: '', last_name: '', class_name: '', parent_name: '', parent_contact: '', total_fee: 0
  });

  const fetchFees = async () => {
    try {
      const { data } = await api.get('/fees');
      setFees(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { 
    fetchFees(); 
    fetch('https://api.exchangerate-api.com/v4/latest/USD')
      .then(res => res.json())
      .then(data => setRates(data.rates))
      .catch(err => console.error("Could not fetch exchange rates:", err));
  }, []);

  const handleEditClick = (row) => {
    setEditStudentId(row.student_id);
    setFormData({
      first_name: row.first_name,
      last_name: row.last_name,
      class_name: row.class,
      parent_name: row.parent_name || '',
      parent_contact: row.parent_contact || '',
      total_fee: row.total_amount
    });
    setShowAddModal(true);
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    try {
      if (editStudentId) {
        // Update existing student
        await api.put(`/students/${editStudentId}`, formData);
      } else {
        // Create student
        const studentRes = await api.post('/students', formData);
        const studentId = studentRes.data.id;
        // Initialize Fee Tracker
        await api.post('/fees', { student_id: studentId, total_amount: formData.total_fee });
      }
      
      setShowAddModal(false);
      setEditStudentId(null);
      setFormData({ first_name: '', last_name: '', class_name: '', parent_name: '', parent_contact: '', total_fee: 0 });
      fetchFees();
    } catch (err) {
      alert('Error updating student');
    }
  };

  const handlePayment = async (feeId, balance, row) => {
    const payment = parseFloat(prompt(`Enter payment amount (Balance: ${balance.toFixed(2)}):`));
    if (!payment || isNaN(payment) || payment <= 0) return;
    const term = prompt('Enter term (e.g. Term 1, Term 2, Term 3):', 'Term 1') || 'Term 1';
    try {
      const { data } = await api.post(`/fees/${feeId}/pay`, { payment_amount: payment, term });
      fetchFees();
      // Auto-print receipt
      printReceipt({ ...row, payment, term, receipt_number: data.receipt_number });
    } catch (err) {
      alert('Payment failed');
    }
  };

  const handleDelete = async (studentId) => {
    if (window.confirm('WARNING: Are you sure you want to delete this student? This will also delete all their fee records, attendance, and results PERMANENTLY.')) {
      try {
        await api.delete(`/students/${studentId}`);
        fetchFees(); // Refresh the list
      } catch (err) {
        alert('Failed to delete student. You might not have permission.');
      }
    }
  };

  const printReceipt = (row) => {
    const schoolName = 'EMIS School';
    const html = `<html><head><title>Receipt</title>
    <style>body{font-family:Arial,sans-serif;padding:40px;max-width:500px;margin:auto}
    h2{text-align:center;color:#006B3F}hr{border-color:#eee}
    .row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f5f5f5}
    .total{font-size:1.2rem;font-weight:bold;color:#006B3F}
    .stamp{text-align:center;margin-top:30px;border:2px solid #10B981;padding:10px;border-radius:8px;color:#10B981;font-weight:bold}
    </style></head><body>
    <h2>${schoolName}</h2>
    <p style="text-align:center;color:#999">Fee Payment Receipt</p><hr/>
    <div class="row"><span>Receipt No.</span><strong>${row.receipt_number || 'N/A'}</strong></div>
    <div class="row"><span>Student</span><span>${row.first_name} ${row.last_name}</span></div>
    <div class="row"><span>Class</span><span>${row.class}</span></div>
    <div class="row"><span>Term</span><span>${row.term}</span></div>
    <div class="row"><span>Date</span><span>${new Date().toLocaleDateString('en-GH')}</span></div>
    <hr/>
    <div class="row total"><span>Amount Paid</span><span>GHS ${parseFloat(row.payment).toFixed(2)}</span></div>
    <div class="stamp">PAYMENT RECEIVED ✓</div>
    <p style="text-align:center;color:#ccc;font-size:0.75rem;margin-top:20px">Thank you for your payment. Keep this receipt for your records.</p>
    </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.print();
  };

  const filteredFees = fees.filter(f => filter === 'All' || f.status === filter);

  const getStatusBadgeClass = (status) => {
    if (status === 'Fully Paid') return 'badge fully-paid';
    if (status === 'Owing') return 'badge owing';
    return 'badge partial';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Enrollment</span>
          <h1 className="page-header-title">JHS & SHS Enrolment</h1>
          <p className="page-header-copy">Register BECE/WASSCE candidates, review termly balances, and manage fee payments with a responsive table and quick action controls.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1496259217190-3006c10b0b7b?auto=format&fit=crop&w=900&q=80"
          alt="Student enrollment"
        />
      </div>

      <div className="flex-between mb-4" style={{ alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="section-title">Students & Fees</h2>
          <p className="text-muted">Use the student form below to enroll a new learner or update existing fee records.</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setShowAddModal(!showAddModal);
          if (showAddModal) setEditStudentId(null);
          if (!showAddModal) setFormData({ first_name: '', last_name: '', class_name: '', parent_name: '', parent_contact: '', total_fee: 0 });
        }}>
          {showAddModal ? 'Cancel' : '+ Enroll New Student'}
        </button>
      </div>

      {showAddModal && (
        <div className="card panel-card" style={{ marginBottom: '2rem', borderTop: '4px solid var(--primary-color)' }}>
          <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
            {editStudentId ? 'Edit Student Details' : 'Student Details'}
          </h2>
          <form onSubmit={handleEnroll} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group"><label>First Name</label><input type="text" className="input-field" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} required/></div>
            <div className="input-group"><label>Last Name</label><input type="text" className="input-field" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} required/></div>
            <div className="input-group"><label>Class / Level (e.g., JHS 1)</label><input type="text" className="input-field" placeholder="JHS 1, SHS 2..." value={formData.class_name} onChange={e => setFormData({...formData, class_name: e.target.value})} required/></div>
            <div className="input-group"><label>Total Fee Amount</label><input type="number" step="0.01" className="input-field" value={formData.total_fee} onChange={e => setFormData({...formData, total_fee: e.target.value})} disabled={!!editStudentId} required/></div>
            <div className="input-group"><label>Parent Name</label><input type="text" className="input-field" value={formData.parent_name} onChange={e => setFormData({...formData, parent_name: e.target.value})} /></div>
            <div className="input-group"><label>Parent Contact</label><input type="text" className="input-field" value={formData.parent_contact} onChange={e => setFormData({...formData, parent_contact: e.target.value})} /></div>
            <div style={{ gridColumn: 'span 2', textAlign: 'right', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary">{editStudentId ? 'Save Changes' : 'Enroll & Initialize Fees'}</button>
            </div>
          </form>
        </div>
      )}

      {selectedStudent && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card panel-card" style={{ width: '400px', background: 'var(--surface-color)', position: 'relative', borderTop: '4px solid var(--primary-color)' }}>
            <button onClick={() => setSelectedStudent(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem', marginTop: '1rem' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: '#fff', fontSize: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontWeight: 'bold' }}>
                {selectedStudent.first_name[0]}{selectedStudent.last_name[0]}
              </div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{selectedStudent.first_name} {selectedStudent.last_name}</h2>
              <p style={{ color: 'var(--text-muted)' }}>{selectedStudent.class}</p>
              <div style={{ marginTop: '0.75rem' }}><span className={getStatusBadgeClass(selectedStudent.status)}>{selectedStudent.status}</span></div>
            </div>
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Student ID:</span>
                <span style={{ fontWeight: '600' }}>STU-{selectedStudent.student_id.toString().padStart(4, '0')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Parent Name:</span>
                <span style={{ fontWeight: '500' }}>{selectedStudent.parent_name || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Parent Contact:</span>
                <span style={{ fontWeight: '500' }}>{selectedStudent.parent_contact || 'N/A'}</span>
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSelectedStudent(null)}>Close ID Card</button>
          </div>
        </div>
      )}

      <div className="card panel-card table-card">
        <div style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 className="section-title">Fee Records</h2>
              <p className="text-muted" style={{ fontSize: '0.95rem' }}>Track payments and balances across the student body.</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500' }}>Currency:</label>
                <select className="input-field" style={{ padding: '0.4rem 0.75rem', width: 'auto' }} value={currency} onChange={e => setCurrency(e.target.value)}>
                  <option value="GHS">GHS (₵)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="NGN">NGN (₦)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['All', 'Fully Paid', 'Partial', 'Owing'].map(f => (
                <button 
                  key={f} 
                  onClick={() => setFilter(f)}
                  className="btn"
                  style={{ 
                    padding: '0.5rem 1rem', 
                    fontSize: '0.875rem',
                    backgroundColor: filter === f ? 'var(--primary-color)' : 'transparent',
                    color: filter === f ? '#fff' : 'var(--text-main)',
                    border: filter === f ? 'none' : '1px solid var(--border-color)'
                  }}
                >
                  {f}
                </button>
              ))}
              </div>
            </div>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student Code</th>
                <th>Name</th>
                <th>Class</th>
                <th>Total Fee</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredFees.map(row => {
                const balance = row.total_amount - row.amount_paid;
                const rate = rates[currency] || 1;
                const symbol = { 'USD': '$', 'EUR': '€', 'GBP': '£', 'NGN': '₦', 'INR': '₹', 'GHS': '₵' }[currency] || '$';
                
                const convert = (amt) => symbol + (amt * rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

                return (
                  <tr key={row.id}>
                    <td>STU-{row.student_id.toString().padStart(4, '0')}</td>
                    <td>
                      <button 
                        onClick={() => setSelectedStudent(row)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', fontWeight: '600', cursor: 'pointer', textAlign: 'left', fontSize: 'inherit', fontFamily: 'inherit', padding: 0 }}
                      >
                        {row.first_name} {row.last_name}
                      </button>
                    </td>
                    <td>{row.class}</td>
                    <td>{convert(row.total_amount)}</td>
                    <td style={{ color: 'var(--primary-color)', fontWeight: '600' }}>{convert(row.amount_paid)}</td>
                    <td style={{ color: balance > 0 ? 'var(--danger-color)' : 'inherit', fontWeight: '600' }}>
                      {convert(balance)}
                    </td>
                    <td><span className={getStatusBadgeClass(row.status)}>{row.status}</span></td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                         onClick={() => handleEditClick(row)} 
                         className="btn btn-secondary" 
                         style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      >
                         Edit
                      </button>
                      <button 
                         onClick={() => handlePayment(row.id, balance)} 
                         className="btn btn-primary" 
                         style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                         disabled={row.status === 'Fully Paid'}
                      >
                         Pay
                      </button>
                      {isAdmin && (
                        <button 
                           onClick={() => handleDelete(row.student_id)} 
                           className="btn" 
                           style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem', background: '#FEE2E2', color: '#DC2626', border: 'none' }}
                           title="Delete Student"
                        >
                           <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredFees.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records found for "{filter}".</div>}
        </div>
      </div>
    </div>
  );
};

export default Students;
