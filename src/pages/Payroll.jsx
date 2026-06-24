import React, { useState, useEffect } from 'react';
import { Plus, Printer, Trash2, CheckCircle } from 'lucide-react';
import api from '../api';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const Payroll = () => {
  const now = new Date();
  const [payroll, setPayroll] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filterMonth, setFilterMonth] = useState(MONTHS[now.getMonth()]);
  const [filterYear, setFilterYear] = useState(String(now.getFullYear()));
  const [form, setForm] = useState({
    staff_id: '', month: MONTHS[now.getMonth()], year: now.getFullYear(),
    basic_salary: '', allowances: '', ssnit_deduction: '', tax_deduction: ''
  });

  const fetchPayroll = () => {
    api.get(`/payroll?month=${filterMonth}&year=${filterYear}`)
      .then(({ data }) => setPayroll(data));
  };

  useEffect(() => {
    api.get('/staff').then(({ data }) => setStaffList(data));
  }, []);

  useEffect(() => { fetchPayroll(); }, [filterMonth, filterYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Use the values from form - if empty, backend will auto-calc, but here we provide what's in the UI
    await api.post('/payroll', form);
    setShowForm(false);
    fetchPayroll();
  };

  const handleBasicSalaryChange = (val) => {
    const basic = parseFloat(val) || 0;
    const ssnit = (basic * 0.055).toFixed(2);
    const tax = (basic * 0.10).toFixed(2);
    setForm({ ...form, basic_salary: val, ssnit_deduction: ssnit, tax_deduction: tax });
  };

  const handleMarkPaid = async (id) => {
    await api.put(`/payroll/${id}/pay`);
    fetchPayroll();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this payroll entry?')) {
      await api.delete(`/payroll/${id}`);
      fetchPayroll();
    }
  };

  const printPayslip = (row) => {
    const net = (parseFloat(row.basic_salary) + parseFloat(row.allowances || 0) - parseFloat(row.ssnit_deduction || 0) - parseFloat(row.tax_deduction || 0)).toFixed(2);
    const html = `<html><head><title>Payslip</title>
    <style>body{font-family:Arial,sans-serif;padding:40px;max-width:600px;margin:auto}
    h1{color:#006B3F;text-align:center}hr{border-color:#ddd}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0}
    .total{font-size:1.3rem;font-weight:bold;color:#006B3F}
    </style></head><body>
    <h1>EMIS School — Payslip</h1>
    <p style="text-align:center">${filterMonth} ${filterYear}</p><hr/>
    <div class="row"><span>Employee Name</span><strong>${row.staff_name}</strong></div>
    <div class="row"><span>Role</span><span>${row.staff_role}</span></div>
    <div class="row"><span>Basic Salary</span><span>GHS ${parseFloat(row.basic_salary).toFixed(2)}</span></div>
    <div class="row"><span>Allowances</span><span>GHS ${parseFloat(row.allowances||0).toFixed(2)}</span></div>
    <div class="row"><span>SSNIT Deduction (13.5%)</span><span style="color:red">- GHS ${parseFloat(row.ssnit_deduction||0).toFixed(2)}</span></div>
    <div class="row"><span>Income Tax (GRA)</span><span style="color:red">- GHS ${parseFloat(row.tax_deduction||0).toFixed(2)}</span></div>
    <hr/>
    <div class="row total"><span>NET SALARY</span><span>GHS ${net}</span></div>
    <p style="margin-top:50px;color:#ccc;text-align:center;font-size:0.8rem">Printed ${new Date().toDateString()}</p>
    </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.print();
  };

  const totals = payroll.reduce((acc, r) => {
    acc.basic += parseFloat(r.basic_salary) || 0;
    acc.net += parseFloat(r.net_salary) || 0;
    return acc;
  }, { basic: 0, net: 0 });

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">HR & Finance</span>
          <h1 className="page-header-title">Staff Payroll</h1>
          <p className="page-header-copy">Manage monthly salaries with SSNIT and GRA tax deductions. Print payslips for each staff member and track payment status.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1.25rem', borderTop: '4px solid var(--primary-color)', margin: 0 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>Total Basic</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>GHS {totals.basic.toLocaleString()}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderTop: '4px solid #10B981', margin: 0 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>Total Net Payable</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#10B981' }}>GHS {totals.net.toLocaleString()}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderTop: '4px solid #F59E0B', margin: 0 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>Staff on Payroll</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#F59E0B' }}>{payroll.length}</div>
        </div>
      </div>

      {/* Filters & Add */}
      <div className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '130px' }}>
          <label>Month</label>
          <select className="input-field" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
            {MONTHS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="input-group" style={{ margin: 0, flex: 1, minWidth: '100px' }}>
          <label>Year</label>
          <input type="number" className="input-field" value={filterYear} onChange={e => setFilterYear(e.target.value)} min="2020" max="2035" />
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={16} /> Add Entry
        </button>
      </div>

      {showForm && (
        <div className="card panel-card" style={{ borderTop: '4px solid var(--primary-color)' }}>
          <h3 className="section-title">New Payroll Entry</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="input-group">
              <label>Staff Member</label>
              <select className="input-field" value={form.staff_id} onChange={e => setForm({ ...form, staff_id: e.target.value })} required>
                <option value="">Select staff…</option>
                {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group"><label>Month</label>
              <select className="input-field" value={form.month} onChange={e => setForm({ ...form, month: e.target.value })}>
                {MONTHS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="input-group"><label>Year</label>
              <input type="number" className="input-field" value={form.year} onChange={e => setForm({ ...form, year: parseInt(e.target.value) })} required />
            </div>
            <div className="input-group"><label>Basic Salary (GHS)</label>
              <input type="number" className="input-field" step="0.01" value={form.basic_salary} onChange={e => handleBasicSalaryChange(e.target.value)} required />
            </div>
            <div className="input-group"><label>Allowances (GHS)</label>
              <input type="number" className="input-field" step="0.01" value={form.allowances} onChange={e => setForm({ ...form, allowances: e.target.value })} />
            </div>
            <div className="input-group"><label>SSNIT Deduction (GHS)</label>
              <input type="number" className="input-field" step="0.01" value={form.ssnit_deduction} onChange={e => setForm({ ...form, ssnit_deduction: e.target.value })} />
            </div>
            <div className="input-group"><label>Income Tax — GRA (GHS)</label>
              <input type="number" className="input-field" step="0.01" value={form.tax_deduction} onChange={e => setForm({ ...form, tax_deduction: e.target.value })} />
            </div>
            <div className="input-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Entry</button>
            </div>
          </form>
        </div>
      )}

      <div className="card panel-card table-card" style={{ margin: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Staff</th><th>Role</th><th>Basic</th><th>Allowances</th><th>SSNIT</th><th>Tax</th><th>Net Salary</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {payroll.map(row => (
                <tr key={row.id}>
                  <td style={{ fontWeight: '600' }}>{row.staff_name}</td>
                  <td><span className="badge partial" style={{ textTransform: 'capitalize' }}>{row.staff_role}</span></td>
                  <td>GHS {parseFloat(row.basic_salary).toLocaleString()}</td>
                  <td>GHS {parseFloat(row.allowances||0).toLocaleString()}</td>
                  <td style={{ color: '#EF4444' }}>- GHS {parseFloat(row.ssnit_deduction||0).toLocaleString()}</td>
                  <td style={{ color: '#EF4444' }}>- GHS {parseFloat(row.tax_deduction||0).toLocaleString()}</td>
                  <td style={{ fontWeight: '700', color: '#10B981' }}>GHS {parseFloat(row.net_salary||0).toLocaleString()}</td>
                  <td>
                    {row.paid ? <span className="badge fully-paid">Paid</span> : <span className="badge owing">Pending</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {!row.paid && <button className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => handleMarkPaid(row.id)}><CheckCircle size={13} /></button>}
                      <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => printPayslip(row)}><Printer size={13} /></button>
                      <button className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', border: '1px solid var(--border-color)', color: '#EF4444' }} onClick={() => handleDelete(row.id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {payroll.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No payroll entries for {filterMonth} {filterYear}.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Payroll;
