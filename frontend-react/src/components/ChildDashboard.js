import React, { useState, useEffect, useCallback } from 'react';
import { learningAPI, reportsAPI, messagesAPI, progressAPI, usersAPI } from '../services/api';

const ChildDashboard = () => {
  const [activeTab, setActiveTab] = useState('learning');
  const [modules, setModules] = useState([]);
  const [gradeFilter, setGradeFilter] = useState('');
  const [reportText, setReportText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [severity, setSeverity] = useState('low');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState({ recipientId: '', content: '' });
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [trustedAdults, setTrustedAdults] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalModule, setModalModule] = useState(null);
  const [assignmentAnswer, setAssignmentAnswer] = useState('');

  const loadModules = useCallback(async () => {
    setLoading(true);
    try {
      const params = { type: 'lesson' };
      if (gradeFilter) {
        params.gradeLevel = gradeFilter;
      }
      const response = await learningAPI.getAll(params);
      setModules(response.data);
    } catch (error) {
      console.error('Failed to load modules:', error);
    }
    setLoading(false);
  }, [gradeFilter]);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await messagesAPI.getAll();
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
    setLoading(false);
  }, []);

  const loadTrustedAdults = useCallback(async () => {
    try {
      const response = await usersAPI.trustedAdults();
      setTrustedAdults(response.data?.users || []);
    } catch (error) {
      console.error('Failed to load trusted users:', error);
    }
  }, []);

  const loadProgress = useCallback(async () => {
    setLoading(true);
    try {
      const response = await progressAPI.getMyProgress();
      setProgress(response.data);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
    setLoading(false);
  }, []);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const params = { type: 'assignment', upcoming: 'true' };
      if (gradeFilter) {
        params.gradeLevel = gradeFilter;
      }
      const response = await learningAPI.getAll(params);
      setAssignments(response.data);
    } catch (error) {
      console.error('Failed to load assignments:', error);
    }
    setLoading(false);
  }, [gradeFilter]);

  useEffect(() => {
    if (activeTab === 'learning') {
      loadModules();
      loadProgress();
    } else if (activeTab === 'assignments') {
      loadAssignments();
      loadProgress();
    } else if (activeTab === 'messages') {
      loadMessages();
      if (trustedAdults.length === 0) {
        loadTrustedAdults();
      }
    } else if (activeTab === 'progress') {
      loadProgress();
    }
  }, [activeTab, gradeFilter, trustedAdults.length, loadModules, loadAssignments, loadMessages, loadTrustedAdults, loadProgress]);

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    setLoading(true);
    try {
      await reportsAPI.create({
        description: reportText,
        isAnonymous,
        severity,
      });
      setReportText('');
      setIsAnonymous(false);
      setSeverity('low');
      alert('Report submitted successfully. A social worker will review it.');
    } catch (error) {
      alert('Failed to submit report. Please try again.');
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
      const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to send message. Please try again.';
      alert(errorMsg);
      console.error('Message error:', error.response?.data || error);
    }
    setLoading(false);
  };

  const isModuleCompleted = (moduleId) => {
    return progress.some((p) => String(p.module?._id || p.module) === String(moduleId) && (p.completion >= 100 || p.score >= 100));
  };

  const openModuleModal = (moduleDoc) => {
    setModalModule(moduleDoc);
    setAssignmentAnswer('');
    setModalOpen(true);
  };

  const closeModuleModal = () => {
    setModalOpen(false);
    setModalModule(null);
    setAssignmentAnswer('');
  };

  const markModuleComplete = async (moduleId, submissionText) => {
    try {
      await progressAPI.create({
        module: moduleId,
        completion: 100,
        score: 100,
        submissionText: submissionText || undefined
      });
      await loadProgress();
      await loadAssignments();
      await loadModules();
      alert('Saved successfully');
    } catch (error) {
      alert('Failed to save progress.');
    }
    closeModuleModal();
  };

  const handleSubmitAssignment = async () => {
    if (!modalModule) return;
    if (!assignmentAnswer.trim()) {
      alert('Please write your answer before submitting.');
      return;
    }
    await markModuleComplete(modalModule._id, assignmentAnswer.trim());
  };

  const handleMarkComplete = async (moduleId) => {
    if (isModuleCompleted(moduleId)) {
      return;
    }
    setLoading(true);
    try {
      await progressAPI.create({
        module: moduleId,
        completion: 100,
        score: 100,
      });
      loadProgress();
      alert('Progress saved!');
    } catch (error) {
      alert('Failed to save progress.');
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-tabs">
        <button
          className={activeTab === 'learning' ? 'active' : ''}
          onClick={() => setActiveTab('learning')}
        >
          Learning
        </button>
        <button
          className={activeTab === 'assignments' ? 'active' : ''}
          onClick={() => setActiveTab('assignments')}
        >
          Assignments
        </button>
        <button
          className={activeTab === 'report' ? 'active' : ''}
          onClick={() => setActiveTab('report')}
        >
          Safety Report
        </button>
        <button
          className={activeTab === 'messages' ? 'active' : ''}
          onClick={() => setActiveTab('messages')}
        >
          Messages
        </button>
        <button
          className={activeTab === 'progress' ? 'active' : ''}
          onClick={() => setActiveTab('progress')}
        >
          My Progress
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'learning' && (
          <div className="tab-panel">
            <h3>Learning Materials</h3>
            <div className="filter-group">
              <label>Filter by Grade:</label>
              <input
                type="text"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                placeholder="e.g., Grade 5"
              />
              <button onClick={loadModules} className="btn-secondary">Load</button>
            </div>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <div className="modules-list">
                {modules.length === 0 ? (
                  <p>No learning modules available yet.</p>
                ) : (
                  modules.map((module) => (
                    <div key={module._id} className="module-card">
                      <h4>{module.title}</h4>
                      <p>{module.description}</p>
                      <div className="module-meta">
                        <span>Grade: {module.gradeLevel || 'All'}</span>
                        <span>Subject: {module.subject || 'General'}</span>
                      </div>
                      {module.content && (
                        <div className="module-content">
                          <pre>{module.content}</pre>
                        </div>
                      )}
                      <button
                        onClick={() => openModuleModal(module)}
                        className="btn-secondary"
                      >
                        Open to read
                      </button>
                      {!isModuleCompleted(module._id) && (
                        <button
                          onClick={() => handleMarkComplete(module._id)}
                          className="btn-secondary"
                        >
                          Mark as Complete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="tab-panel">
            <h3>Assignments</h3>
            <div className="filter-group">
              <label>Filter by Grade:</label>
              <input
                type="text"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                placeholder="e.g., Grade 5"
              />
              <button onClick={loadAssignments} className="btn-secondary">Refresh</button>
            </div>
            {loading ? (
              <p>Loading assignments...</p>
            ) : (
              <div className="modules-list">
                {assignments.length === 0 ? (
                  <p>No pending assignments. You are all caught up.</p>
                ) : (
                  assignments.map((assignment) => {
                    const completed = isModuleCompleted(assignment._id);
                    const due = assignment.dueDate ? new Date(assignment.dueDate) : null;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    let dueLabel = '';
                    let dueClass = '';
                    if (due) {
                      const dueDay = new Date(due);
                      dueDay.setHours(0, 0, 0, 0);
                      const diff = (dueDay - today) / (1000 * 60 * 60 * 24);
                      dueLabel = `Due ${due.toLocaleDateString()}`;
                      if (diff < 0) {
                        dueClass = 'chip-danger';
                      } else if (diff <= 3) {
                        dueClass = 'chip-warning';
                      } else {
                        dueClass = 'chip-success';
                      }
                    }
                    return (
                      <div key={assignment._id} className="module-card">
                        <h4>{assignment.title}</h4>
                        <p>{assignment.description}</p>
                        <div className="module-meta">
                          <span className="chip">Grade: {assignment.gradeLevel || 'All'}</span>
                          <span className="chip">Subject: {assignment.subject || 'General'}</span>
                          {assignment.estimatedMinutes && (
                            <span className="chip">{assignment.estimatedMinutes} min</span>
                          )}
                          {due && (
                            <span className={`chip ${dueClass}`}>{dueLabel}</span>
                          )}
                        </div>
                        {!completed ? (
                          <button
                            onClick={() => openModuleModal(assignment)}
                            className="btn-secondary"
                          >
                            Open & Submit
                          </button>
                        ) : (
                          <div className="module-completed-actions">
                            <span className="chip chip-success">Completed</span>
                            <button
                              onClick={() => openModuleModal(assignment)}
                              className="btn-secondary"
                            >
                              View
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'report' && (
          <div className="tab-panel">
            <h3>Submit Safety Report</h3>
            <form onSubmit={handleSubmitReport}>
              <div className="form-group">
                <label>Describe what happened</label>
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows="6"
                  required
                  placeholder="Please describe the situation in detail..."
                />
              </div>
              <div className="form-group">
                <label>Severity Level</label>
                <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  Keep my name hidden (anonymous report)
                </label>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                Submit Report
              </button>
            </form>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="tab-panel">
            <h3>Messages</h3>
            <form onSubmit={handleSendMessage} className="message-form">
              <div className="form-group">
                <label>Send to</label>
                <select
                  value={newMessage.recipientId}
                  onChange={(e) => setNewMessage({ ...newMessage, recipientId: e.target.value })}
                  required
                >
                  <option value="">Select a trusted adult</option>
                  {trustedAdults.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role.split('_').join(' ')})
                    </option>
                  ))}
                </select>
                <small className="help-text">
                  Choose a trusted adult (Educator, Social worker, or Guardian).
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

        {activeTab === 'progress' && (
          <div className="tab-panel">
            <h3>My Learning Progress</h3>
            {loading ? (
              <p>Loading progress...</p>
            ) : (
              <div className="progress-list">
                {progress.length === 0 ? (
                  <p>No progress recorded yet. Complete some learning modules to see your progress here.</p>
                ) : (
                  progress.map((p) => (
                    <div key={p._id} className="progress-card">
                      <h4>{p.module?.title || 'Module'}</h4>
                      <div className="progress-stats">
                        <span>Score: {p.score || p.completion || 0}%</span>
                        <span>Completion: {p.completion || 0}%</span>
                        <span>Date: {new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${Math.min(p.completion || p.score || 0, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {modalOpen && modalModule && (
        <div className="modal-overlay" onClick={closeModuleModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{modalModule.title}</div>
                <div className="modal-subtitle">
                  {modalModule.type === 'assignment' ? 'Assignment' : 'Lesson'}
                </div>
              </div>
              <button onClick={closeModuleModal} className="btn-secondary btn-close">
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="module-meta">
                <span className="chip">Grade: {modalModule.gradeLevel || 'All'}</span>
                <span className="chip">Subject: {modalModule.subject || 'General'}</span>
                {modalModule.estimatedMinutes && (
                  <span className="chip">{modalModule.estimatedMinutes} min</span>
                )}
                {modalModule.type === 'assignment' && modalModule.dueDate && (
                  <span className="chip chip-warning">Due {new Date(modalModule.dueDate).toLocaleDateString()}</span>
                )}
              </div>
              {modalModule.description && <p className="modal-desc">{modalModule.description}</p>}
              {modalModule.content ? (
                <div className="modal-content-box">
                  <pre>{modalModule.content}</pre>
                </div>
              ) : (
                <div className="modal-content-box">
                  <div className="empty-state-text">No full content saved for this module.</div>
                </div>
              )}
              {modalModule.type === 'assignment' && !isModuleCompleted(modalModule._id) && (
                <div className="form-group">
                  <label>Write your answer</label>
                  <textarea
                    value={assignmentAnswer}
                    onChange={(e) => setAssignmentAnswer(e.target.value)}
                    rows="6"
                    required
                    placeholder="Type your answer here"
                  />
                </div>
              )}
              {modalModule.type === 'assignment' && isModuleCompleted(modalModule._id) && (
                <div className="help-text">You already completed this assignment.</div>
              )}
              {modalModule.type === 'assignment' && (() => {
                const record = progress.find((p) => String(p.module?._id || p.module) === String(modalModule._id));
                if (!record || !record.educatorFeedback) return null;
                return (
                  <div className="submission-box">
                    <div className="submission-title">Educator feedback</div>
                    <div className="submission-text">{record.educatorFeedback}</div>
                  </div>
                );
              })()}
              {modalModule.type === 'assignment' && (() => {
                const record = progress.find((p) => String(p.module?._id || p.module) === String(modalModule._id));
                if (!record || record.score === undefined || record.score === null) return null;
                return (
                  <div className="chip chip-success">Score: {record.score}%</div>
                );
              })()}
              {modalModule.type !== 'assignment' && modalModule.contentUrl && (
                <a className="btn-secondary" href={modalModule.contentUrl} target="_blank" rel="noreferrer">
                  Open external content
                </a>
              )}
            </div>
            <div className="modal-actions">
              {modalModule.type === 'assignment' && !isModuleCompleted(modalModule._id) && (
                <button onClick={handleSubmitAssignment} className="btn-primary">
                  Submit & mark as done
                </button>
              )}
              {modalModule.type !== 'assignment' && !isModuleCompleted(modalModule._id) && (
                <button
                  onClick={() => markModuleComplete(modalModule._id)}
                  className="btn-primary"
                >
                  Mark as complete
                </button>
              )}
              {isModuleCompleted(modalModule._id) && (
                <button onClick={closeModuleModal} className="btn-secondary">
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildDashboard;
