import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ChildDashboard from './ChildDashboard';
import EducatorDashboard from './EducatorDashboard';
import SocialWorkerDashboard from './SocialWorkerDashboard';
import GuardianDashboard from './GuardianDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderDashboard = () => {
    switch (user?.role) {
      case 'child':
        return <ChildDashboard />;
      case 'educator':
        return <EducatorDashboard />;
      case 'social_worker':
        return <SocialWorkerDashboard />;
      case 'guardian':
        return <GuardianDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <div>Unknown role</div>;
    }
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-mark">H</div>
          <div className="brand-text">
            <div className="brand-name">HavenLearn</div>
            <div className="brand-tag">Learn. Heal. Protect.</div>
          </div>
        </div>
        <div className="sidebar-user">
          <div className="avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div>
          <div className="sidebar-user-meta">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role}</div>
            <div className="sidebar-user-id">ID: {user?.id}</div>
          </div>
        </div>
        <div className="sidebar-actions">
          <button onClick={handleLogout} className="btn btn-secondary btn-full">Logout</button>
        </div>
      </aside>
      <div className="content">
        <header className="topbar">
          <div className="topbar-title">Dashboard</div>
          <div className="topbar-chip">{user?.role}</div>
        </header>
        <main className="main">
          {renderDashboard()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
