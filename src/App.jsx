import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Students from './pages/Students';
import Staff from './pages/Staff';
import Programs from './pages/Programs';
import Events from './pages/Events';
import Settings from './pages/Settings';
import Attendance from './pages/Attendance';
import Results from './pages/Results';
import Payroll from './pages/Payroll';
import Notices from './pages/Notices';
import Timetable from './pages/Timetable';
import AuditLog from './pages/AuditLog';
import ParentPortal from './pages/ParentPortal';

const PrivateRoute = ({ children }) => {
  const isAuth = !!localStorage.getItem('token');
  return isAuth ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="staff" element={<Staff />} />
          <Route path="programs" element={<Programs />} />
          <Route path="events" element={<Events />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="results" element={<Results />} />
          <Route path="payroll" element={<Payroll />} />
          <Route path="notices" element={<Notices />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="parent-portal" element={<ParentPortal />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
