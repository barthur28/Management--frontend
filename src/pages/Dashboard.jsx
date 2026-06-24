import React, { useEffect, useState } from 'react';
import { Users, UserSquare, Calendar, Download, TrendingUp, AlertCircle } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import api from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({ students: 0, staff: 0, events: 0 });
  const [revenueData, setRevenueData] = useState([]);
  const [topDebtors, setTopDebtors] = useState([]);
  const [attendanceTrend, setAttendanceTrend] = useState([]);

  useEffect(() => {
    api.get('/stats').then(({ data }) => setStats(data));
    api.get('/revenue-stats').then(({ data }) => setRevenueData(data));
    api.get('/top-debtors').then(({ data }) => setTopDebtors(data));
    api.get('/attendance-trend').then(({ data }) => setAttendanceTrend(data));
  }, []);

  const handleExport = () => {
    window.open(`${api.defaults.baseURL}/export-enrollment`, '_blank');
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2rem' }}>
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</p>
        <h3 style={{ fontSize: '2.5rem', fontWeight: '700', marginTop: '0.5rem' }}>{value}</h3>
      </div>
      <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
        {icon}
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill" style={{ background: 'var(--accent-color)', color: '#fff', border: 'none' }}>GES Analytics</span>
          <h1 className="page-header-title">EMIS Administrator Dashboard</h1>
          <p className="page-header-copy">Real-time overview of school operations, financial health, and academic performance metrics.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Download size={18} /> Export Enrollment Report
        </button>
      </div>

      <div className="stat-grid">
        <StatCard title="Total Enrolled Pupils" value={stats.students} icon={<Users size={30} />} color="var(--primary-color)" />
        <StatCard title="Active Staff Members" value={stats.staff} icon={<UserSquare size={30} />} color="#10B981" />
        <StatCard title="Upcoming Events" value={stats.events} icon={<Calendar size={30} />} color="#F59E0B" />
      </div>

      <div className="grid-2" style={{ marginTop: '2.5rem' }}>
        <div className="card panel-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <TrendingUp size={20} color="var(--primary-color)" />
            <h3 style={{ margin: 0 }}>Class Revenue Analysis</h3>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={revenueData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
                />
                <Legend iconType="circle" />
                <Bar dataKey="earned" name="Paid (GHS)" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outstanding" name="Owed (GHS)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card panel-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Calendar size={20} color="#10B981" />
            <h3 style={{ margin: 0 }}>Attendance Rates — Last 14 Days</h3>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="date" fontSize={10} angle={-45} textAnchor="end" height={60} interval={1} />
                <YAxis fontSize={12} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="#10B981" strokeWidth={3} dot={{ stroke: '#10B981', strokeWidth: 2, fill: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card panel-card" style={{ marginTop: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <AlertCircle size={20} color="#EF4444" />
          <h3 style={{ margin: 0 }}>Top 5 Outstanding Balances</h3>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Student Name</th><th>Class</th><th>Amount Owed</th><th>Status</th></tr>
            </thead>
            <tbody>
              {topDebtors.map((d, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: '600' }}>{d.first_name} {d.last_name}</td>
                  <td>{d.class}</td>
                  <td style={{ color: '#EF4444', fontWeight: 'bold' }}>₵{d.balance.toLocaleString()}</td>
                  <td><span className="badge partial">Unpaid</span></td>
                </tr>
              ))}
              {topDebtors.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#999' }}>No outstanding debts found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
