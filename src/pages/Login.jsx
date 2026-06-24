import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Login = () => {
  const [credentials, setCredentials] = useState({ username: 'admin', password: 'admin123' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', credentials);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-panel">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
            alt="Team working on education management"
            loading="lazy"
          />
          <div>
            <h3>Welcome back to EMIS</h3>
            <p>Effortlessly manage staff, programs, events and student records in one polished dashboard.</p>
          </div>
          <ul className="auth-features">
            <li><span className="auth-feature-bullet" />Secure login for your administration team</li>
            <li><span className="auth-feature-bullet" />Fast access to student and program data</li>
            <li><span className="auth-feature-bullet" />Clean, modern interface for daily workflows</li>
          </ul>
        </div>

        <div className="auth-form">
          <h2>EMIS Login</h2>
          {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center', fontSize: '0.875rem' }}>{error}</div>}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                className="input-field"
                value={credentials.username}
                onChange={e => setCredentials({...credentials, username: e.target.value})}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                className="input-field"
                value={credentials.password}
                onChange={e => setCredentials({...credentials, password: e.target.value})}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Login</button>
          </form>
          <div className="auth-bottom-text">
            Don't have an account? <Link to="/signup" style={{ color: 'var(--primary-color)', fontWeight: '600' }}>Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
