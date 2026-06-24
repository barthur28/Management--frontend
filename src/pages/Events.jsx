import React, { useState, useEffect } from 'react';
import api from '../api';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', event_date: '' });

  const fetchEvents = async () => {
    const { data } = await api.get('/events');
    setEvents(data);
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/events', form);
    setForm({ title: '', description: '', event_date: '' });
    fetchEvents();
  };

  const handleDelete = async (id) => {
    await api.delete(`/events/${id}`);
    fetchEvents();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="small-pill">Events</span>
          <h1 className="page-header-title">School Events</h1>
          <p className="page-header-copy">Create, review and manage upcoming events. Keep your calendar in sync with clear event cards and a fast add workflow.</p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80"
          alt="School event planning"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem' }}>
        <div className="card panel-card">
           <h2 className="section-title">Upcoming & Past Events</h2>
          {events.length === 0 ? <p className="text-muted">No events planned.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {events.map((ev) => (
                <div key={ev.id} style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-color)' }}>
                  <div>
                     <div style={{ color: 'var(--primary-color)', fontWeight: '600', fontSize: '0.875rem', marginBottom: '0.35rem' }}>{new Date(ev.event_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</div>
                     <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{ev.title}</h3>
                     <p className="text-muted" style={{ fontSize: '0.9rem' }}>{ev.description}</p>
                  </div>
                  <button onClick={() => handleDelete(ev.id)} className="btn btn-danger" style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card panel-card" style={{ height: 'fit-content' }}>
          <h2 className="section-title">Create Event</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Event Title</label>
              <input type="text" className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required/>
            </div>
            <div className="input-group">
              <label>Date</label>
              <input type="date" className="input-field" value={form.event_date} onChange={e => setForm({...form, event_date: e.target.value})} required/>
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea rows={4} className="input-field" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required/>
            </div>
            <button type="submit" className="btn btn-primary">Save Event</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Events;
