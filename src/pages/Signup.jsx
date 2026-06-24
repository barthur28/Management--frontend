import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Signup = () => {
  const [formData, setFormData] = useState({ username: '', password: '', role: 'staff' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-panel">
          <img
            src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80"
            alt="Staff collaborating in an office"
            loading="lazy"
          />
          <div>
            <h3>Create your EMIS account</h3>
            <p>Register new staff members quickly, with role-based access and a polished onboarding experience.</p>
          </div>
          <ul className="auth-features">
            <li><span className="auth-feature-bullet" />Staff and admin registration in one place</li>
            <li><span className="auth-feature-bullet" />Secure credentials and role selection</li>
            <li><span className="auth-feature-bullet" />Simple design built for fast data entry</li>
          </ul>
        </div>

        <div className="auth-form">
          <h2>Register Staff</h2>
          {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center', fontSize: '0.875rem' }}>{error}</div>}
          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                className="input-field"
                onChange={e => setFormData({...formData, username: e.target.value})}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                className="input-field"
                onChange={e => setFormData({...formData, password: e.target.value})}
                required
              />
            </div>
            <div className="input-group">
              <label>Role</label>
              <select
                className="input-field"
                onChange={e => setFormData({...formData, role: e.target.value})}
                value={formData.role}
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Sign Up</button>
          </form>
          <div className="auth-bottom-text">
            Back to <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: '600' }}>Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
