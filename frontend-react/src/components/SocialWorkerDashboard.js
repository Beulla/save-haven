import React, { useState, useEffect } from 'react';
import { reportsAPI, messagesAPI } from '../services/api';

const SocialWorkerDashboard = () => {
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState({ recipientId: '', content: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'reports') {
      loadReports();
    } else if (activeTab === 'messages') {
      loadMessages();
    }
  }, [activeTab]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getAll();
      setReports(response.data || []);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
    setLoading(false);
  };

  const loadMessages = async () => {
    setLoading(true);
    try {
      const response = await messagesAPI.getAll();
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
    setLoading(false);
  };

  const handleUpdateReport = async (reportId, status, notes) => {
    setLoading(true);
    try {
      await reportsAPI.update(reportId, { status, notes });
      alert('Report updated successfully');
      loadReports();
    } catch (error) {
      alert('Failed to update report.');
    }
    setLoading(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.recipientId || !newMessage.content.trim()) return;
    setLoading(true);
    try {
      await messagesAPI.create(newMessage);
      setNewMessage({ recipientId: '', content: '' });
      loadMessages();
      alert('Message sent successfully');
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to send message.';
      alert(errorMsg);
      console.error('Message error:', error.response?.data || error);
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-tabs">
        <button
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => setActiveTab('reports')}
        >
          Reports
        </button>
        <button
          className={activeTab === 'messages' ? 'active' : ''}
          onClick={() => setActiveTab('messages')}
        >
          Messages
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'reports' && (
          <div className="tab-panel">
            <h3>Safety Reports</h3>
            {loading ? (
              <p>Loading reports...</p>
            ) : (
              <div className="reports-list">
                {reports.length === 0 ? (
                  <p>No reports available.</p>
                ) : (
                  reports.map((report) => (
                    <div key={report._id} className="report-card">
                      <div className="report-header">
                        <div>
                          <strong>
                            {report.isAnonymous ? 'Anonymous Report' : report.child?.name || 'Unknown'}
                          </strong>
                          <span className={`severity-badge severity-${report.severity}`}>
                            {report.severity}
                          </span>
                        </div>
                        <span className="report-date">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="report-description">{report.description}</p>
                      <div className="report-status">
                        <span>Status: {report.status || 'pending'}</span>
                        {report.notes && <p>Notes: {report.notes}</p>}
                      </div>
                      <div className="report-actions">
                        <select
                          onChange={(e) => {
                            const notes = prompt('Add notes (optional):');
                            handleUpdateReport(report._id, e.target.value, notes || '');
                          }}
                          defaultValue={report.status || 'pending'}
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewing">Reviewing</option>
                          <option value="resolved">Resolved</option>
                          <option value="escalated">Escalated</option>
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="tab-panel">
            <h3>Messages</h3>
            <form onSubmit={handleSendMessage} className="message-form">
              <div className="form-group">
                <label>Send to (User ID)</label>
                <input
                  type="text"
                  value={newMessage.recipientId}
                  onChange={(e) => setNewMessage({ ...newMessage, recipientId: e.target.value })}
                  placeholder="Enter recipient's user ID (MongoDB ObjectId)"
                  required
                />
                <small className="help-text">
                  Enter the user ID of the person you want to message. Check the sidebar for your own ID.
                </small>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  value={newMessage.content}
                  onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                  rows="3"
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                Send Message
              </button>
            </form>
            <div className="messages-list">
              {loading ? (
                <p>Loading messages...</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg._id} className="message-card">
                    <div className="message-header">
                      <strong>{msg.from?.name || 'Unknown'}</strong>
                      <span className="message-date">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p>{msg.content || msg.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialWorkerDashboard;
