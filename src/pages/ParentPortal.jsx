import React, { useState, useEffect } from 'react';
import { User, ClipboardList, CreditCard, GraduationCap, ArrowRight } from 'lucide-react';
import api from '../api';

const ParentPortal = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/parent/my-ward');
                setData(res.data);
            } catch (err) {
                setError(err.response?.data?.error || 'Failed to fetch ward data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading ward analytics...</div>;
    if (error) return <div style={{ padding: '3rem', textAlign: 'center', color: 'red' }}>{error}</div>;

    const { student, fees, attendance, results } = data;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div className="page-header" style={{ marginBottom: '2rem' }}>
                <div>
                    <span className="small-pill" style={{ background: '#10B981', color: '#fff' }}>Parent Portal</span>
                    <h1 className="page-header-title">Ward Monitoring: {student.first_name} {student.last_name}</h1>
                    <p className="page-header-copy">Review your ward's daily attendance, academic results, and fee payment history securely from this portal.</p>
                </div>
            </div>

            <div className="stat-grid" style={{ marginBottom: '2rem' }}>
                <div className="card" style={{ borderTop: '4px solid var(--primary-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>ATTENDANCE RATE</p>
                            <h2 style={{ fontSize: '2rem' }}>{attendance.percentage}%</h2>
                        </div>
                        <ClipboardList color="var(--primary-color)" />
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>{attendance.present} Present / {attendance.total} Recorded</div>
                </div>

                <div className="card" style={{ borderTop: '4px solid #F59E0B' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>FEE BALANCE</p>
                            <h2 style={{ fontSize: '2rem' }}>₵{(fees.total_amount - fees.amount_paid).toLocaleString()}</h2>
                        </div>
                        <CreditCard color="#F59E0B" />
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Status: <span className="badge partial">{fees.status}</span></div>
                </div>

                <div className="card" style={{ borderTop: '4px solid #10B981' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>LEVEL / CLASS</p>
                            <h2 style={{ fontSize: '2rem' }}>{student.class}</h2>
                        </div>
                        <User color="#10B981" />
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Student ID: STU-{student.id.toString().padStart(4, '0')}</div>
                </div>
            </div>

            {/* Results Overview */}
            <div className="card panel-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                    <GraduationCap style={{ color: 'var(--primary-color)' }} />
                    <h2 className="section-title" style={{ margin: 0 }}>Termly Academic Performance</h2>
                </div>
                {results.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No exam results have been uploaded yet for this academic year.</div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr><th>Subject</th><th>Term</th><th>Score</th><th>Remark</th></tr>
                            </thead>
                            <tbody>
                                {results.map(r => (
                                    <tr key={r.id}>
                                        <td style={{ fontWeight: '600' }}>{r.subject}</td>
                                        <td>{r.term} ({r.academic_year})</td>
                                        <td><span className="badge partial">{r.score}%</span></td>
                                        <td style={{ color: 'var(--text-muted)' }}>{r.score >= 50 ? 'Pass' : 'Requires Improvement'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div style={{ marginTop: '2rem', background: 'var(--surface-color)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h4 style={{ margin: 0 }}>Need more detailed information?</h4>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Contact the school administration for printable reports and further guidance.</p>
                </div>
                <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    Contact Support <ArrowRight size={16} />
                </button>
            </div>
        </div>
    );
};

export default ParentPortal;
