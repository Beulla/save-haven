import React, { useState, useEffect } from 'react';
import { progressAPI, messagesAPI } from '../services/api';

const GuardianDashboard = () => {
  const [activeTab, setActiveTab] = useState('progress');
  const [progress, setProgress] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState({ recipientId: '', content: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'progress') {
      loadProgress();
    } else if (activeTab === 'messages') {
      loadMessages();
    }
  }, [activeTab]);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const response = await progressAPI.getAll();
      setProgress(response.data || []);
    } catch (error) {
      console.error('Failed to load progress:', error);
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
          className={activeTab === 'progress' ? 'active' : ''}
          onClick={() => setActiveTab('progress')}
        >
          Child Progress
        </button>
        <button
          className={activeTab === 'messages' ? 'active' : ''}
          onClick={() => setActiveTab('messages')}
        >
          Messages
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'progress' && (
          <div className="tab-panel">
            <h3>Child Learning Progress</h3>
            {loading ? (
              <p>Loading progress...</p>
            ) : (
              <div className="progress-list">
                {progress.length === 0 ? (
                  <p>No progress data available yet.</p>
                ) : (
                  progress.map((p) => (
                    <div key={p._id} className="progress-card">
                      <h4>{p.module?.title || 'Module'}</h4>
                      <div className="progress-stats">
                        <span>Child: {p.child?.name || 'Unknown'}</span>
                        <span>Score: {p.score || p.completion || 0}%</span>
                        <span>Completion: {p.completion || 0}%</span>
                        <span>Date: {new Date(p.createdAt).toLocaleDateString()}</span>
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

export default GuardianDashboard;
