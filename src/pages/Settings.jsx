import React, { useState } from 'react';
import { useTheme } from '../components/ThemeContext';

function Settings() {
  const { themeMode, setThemeMode, primaryColor, setPrimaryColor, accentColor, setAccentColor } = useTheme();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <span className="small-pill">Settings</span>
          <h1 className="page-header-title">Application Settings</h1>
          <p className="page-header-copy">Customize the appearance and theme experience for your EMIS instance, with quick toggles for light, dark, and custom custom localized colors.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80"
          alt="Application settings"
          style={{ borderRadius: '22px' }}
        />
      </div>

      <div className="card panel-card" style={{ maxWidth: '800px' }}>
        <div style={{ padding: '1.75rem' }}>
          <h2 className="section-title">Appearance & Theming</h2>
          <div className="input-group" style={{ marginBottom: '1.75rem' }}>
            <label>Display Mode (Dark/Light)</label>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              {['light', 'dark', 'system'].map(mode => (
                <button 
                  key={mode}
                  onClick={() => setThemeMode(mode)}
                  className={`btn ${themeMode === mode ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    minWidth: '110px',
                    textTransform: 'capitalize'
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
             <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-main)' }}>Custom User Colors</h3>
             <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.875rem' }}>Select your desired custom brand colors for the application below.</p>
             <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 1fr)', gap: '1.5rem' }}>
               <div className="card" style={{ padding: '1rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <input 
                   type="color" 
                   value={primaryColor} 
                   onChange={(e) => setPrimaryColor(e.target.value)} 
                   style={{ width: '50px', height: '50px', border: 'none', borderRadius: '8px', cursor: 'pointer', padding: '0', background: 'transparent' }}
                 />
                 <div>
                   <label style={{ display: 'block', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.2rem' }}>Primary Color</label>
                   <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{primaryColor}</span>
                 </div>
               </div>
               
               <div className="card" style={{ padding: '1rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <input 
                   type="color" 
                   value={accentColor} 
                   onChange={(e) => setAccentColor(e.target.value)} 
                   style={{ width: '50px', height: '50px', border: 'none', borderRadius: '8px', cursor: 'pointer', padding: '0', background: 'transparent' }}
                 />
                 <div>
                   <label style={{ display: 'block', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.2rem' }}>Accent Color</label>
                   <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{accentColor}</span>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
