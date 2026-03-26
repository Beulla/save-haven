import React, { useState, useEffect } from 'react';
import { learningAPI, reportsAPI, progressAPI, messagesAPI } from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ modules: 0, reports: 0, progress: 0, messages: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [modulesRes, reportsRes, progressRes, messagesRes] = await Promise.all([
        learningAPI.getAll(),
        reportsAPI.getAll(),
        progressAPI.getAll(),
        messagesAPI.getAll(),
      ]);
      setStats({
        modules: modulesRes.data?.length || 0,
        reports: reportsRes.data?.length || 0,
        progress: progressRes.data?.length || 0,
        messages: messagesRes.data?.length || 0,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-tabs">
        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="tab-panel">
            <h3>System Overview</h3>
            {loading ? (
              <p>Loading statistics...</p>
            ) : (
              <div className="stats-grid">
                <div className="stat-card">
                  <h4>Learning Modules</h4>
                  <p className="stat-number">{stats.modules}</p>
                </div>
                <div className="stat-card">
                  <h4>Safety Reports</h4>
                  <p className="stat-number">{stats.reports}</p>
                </div>
                <div className="stat-card">
                  <h4>Progress Records</h4>
                  <p className="stat-number">{stats.progress}</p>
                </div>
                <div className="stat-card">
                  <h4>Messages</h4>
                  <p className="stat-number">{stats.messages}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
