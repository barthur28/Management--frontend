import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BookOpen, Calendar, GraduationCap, 
  Settings, ClipboardCheck, FileText, CreditCard, Bell, Clock, Search, ShieldCheck, Heart
} from 'lucide-react';

const Sidebar = () => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    console.warn("Failed to parse user data from storage", e);
  }
  const role = user?.role || 'staff';

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} />, roles: ['admin', 'staff'] },
    { name: 'Parent Portal (Preview)', path: '/parent-portal', icon: <Heart size={20} />, roles: ['parent', 'admin'] },
    { name: 'Students', path: '/students', icon: <GraduationCap size={20} />, roles: ['admin', 'staff'] },
    { name: 'Attendance', path: '/attendance', icon: <ClipboardCheck size={20} />, roles: ['admin', 'staff'] },
    { name: 'Results', path: '/results', icon: <FileText size={20} />, roles: ['admin', 'staff'] },
    { name: 'Staff', path: '/staff', icon: <Users size={20} />, roles: ['admin'] },
    { name: 'Payroll', path: '/payroll', icon: <CreditCard size={20} />, roles: ['admin'] },
    { name: 'Programs', path: '/programs', icon: <BookOpen size={20} />, roles: ['admin', 'staff'] },
    { name: 'Timetable', path: '/timetable', icon: <Clock size={20} />, roles: ['admin', 'staff'] },
    { name: 'Notices', path: '/notices', icon: <Bell size={20} />, roles: ['admin', 'staff'] },
    { name: 'Events', path: '/events', icon: <Calendar size={20} />, roles: ['admin', 'staff'] },
    { name: 'Audit Log', path: '/audit', icon: <ShieldCheck size={20} />, roles: ['admin'] },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} />, roles: ['admin', 'staff', 'parent'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(role));

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      backgroundColor: 'var(--surface-color)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem 1rem'
    }}>
      <div style={{ paddingBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>
          E
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.025em' }}>EMIS</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto', flex: 1 }}>
        {filteredItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 1rem',
              borderRadius: '8px',
              color: isActive ? 'var(--primary-color)' : 'var(--text-muted)',
              backgroundColor: isActive ? 'rgba(0, 107, 63, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'all 0.2s',
              fontSize: '0.9rem'
            })}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
