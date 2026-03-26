import React, { useState, useEffect } from 'react';
import { learningAPI, progressAPI } from '../services/api';

const EducatorDashboard = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [modules, setModules] = useState([]);
  const [allProgress, setAllProgress] = useState([]);
  const [markScores, setMarkScores] = useState({});
  const [markFeedback, setMarkFeedback] = useState({});
  const [newModule, setNewModule] = useState({
    title: '',
    description: '',
    content: '',
    subject: '',
    gradeLevel: '',
    type: 'lesson',
    estimatedMinutes: '',
    dueDate: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'modules') {
      loadModules();
    } else if (activeTab === 'progress') {
      loadAllProgress();
    }
  }, [activeTab]);

  const loadModules = async () => {
    setLoading(true);
    try {
      const response = await learningAPI.getAll();
      setModules(response.data);
    } catch (error) {
      console.error('Failed to load modules:', error);
    }
    setLoading(false);
  };

  const loadAllProgress = async () => {
    setLoading(true);
    try {
      const response = await progressAPI.getAll();
      setAllProgress(response.data || []);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
    setLoading(false);
  };

  const handleMarkScore = async (p) => {
    if (p.module?.type !== 'assignment') return;
    const scoreValue = markScores[p._id];
    if (scoreValue === undefined || scoreValue === null || scoreValue === '') return;
    try {
      await progressAPI.create({
        child: p.child?._id || p.child,
        module: p.module?._id || p.module,
        completion: p.completion || 100,
        score: Number(scoreValue),
        submissionText: p.submissionText || p.notes || '',
        educatorFeedback: markFeedback[p._id] || p.educatorFeedback || ''
      });
      setMarkScores({});
      setMarkFeedback({});
      loadAllProgress();
    } catch (error) {
      alert('Failed to save marks.');
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await learningAPI.create(newModule);
      setNewModule({
        title: '',
        description: '',
        content: '',
        subject: '',
        gradeLevel: '',
        type: 'lesson',
        estimatedMinutes: '',
        dueDate: ''
      });
      alert('Learning module created successfully!');
      loadModules();
    } catch (error) {
      alert('Failed to create module. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-tabs">
        <button
          className={activeTab === 'create' ? 'active' : ''}
          onClick={() => setActiveTab('create')}
        >
          Create Module
        </button>
        <button
          className={activeTab === 'modules' ? 'active' : ''}
          onClick={() => setActiveTab('modules')}
        >
          My Modules
        </button>
        <button
          className={activeTab === 'progress' ? 'active' : ''}
          onClick={() => setActiveTab('progress')}
        >
          Student Progress
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'create' && (
          <div className="tab-panel">
            <h3>Create Learning Module or Assignment</h3>
            <form onSubmit={handleCreateModule}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={newModule.title}
                  onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newModule.description}
                  onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                  rows="3"
                  required
                />
              </div>
              <div className="form-group">
                <label>Content</label>
                <textarea
                  value={newModule.content}
                  onChange={(e) => setNewModule({ ...newModule, content: e.target.value })}
                  rows="8"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={newModule.subject}
                    onChange={(e) => setNewModule({ ...newModule, subject: e.target.value })}
                    placeholder="e.g., Math, English"
                  />
                </div>
                <div className="form-group">
                  <label>Grade Level</label>
                  <input
                    type="text"
                    value={newModule.gradeLevel}
                    onChange={(e) => setNewModule({ ...newModule, gradeLevel: e.target.value })}
                    placeholder="e.g., Grade 5"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={newModule.type}
                    onChange={(e) => setNewModule({ ...newModule, type: e.target.value })}
                  >
                    <option value="lesson">Lesson</option>
                    <option value="assignment">Assignment</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Estimated Minutes</label>
                  <input
                    type="number"
                    min="1"
                    value={newModule.estimatedMinutes}
                    onChange={(e) => setNewModule({ ...newModule, estimatedMinutes: e.target.value })}
                    placeholder="e.g., 20"
                  />
                </div>
              </div>
              {newModule.type === 'assignment' && (
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={newModule.dueDate}
                    onChange={(e) => setNewModule({ ...newModule, dueDate: e.target.value })}
                    required
                  />
                </div>
              )}
              <button type="submit" className="btn-primary" disabled={loading}>
                Create Module
              </button>
            </form>
          </div>
        )}

        {activeTab === 'modules' && (
          <div className="tab-panel">
            <h3>All Learning Modules</h3>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <div className="modules-list">
                {modules.length === 0 ? (
                  <p>No modules created yet.</p>
                ) : (
                  modules.map((module) => (
                    <div key={module._id} className="module-card">
                      <h4>{module.title}</h4>
                      <p>{module.description}</p>
                      <div className="module-meta">
                        <span>Grade: {module.gradeLevel || 'All'}</span>
                        <span>Subject: {module.subject || 'General'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="tab-panel">
            <h3>Student Progress Overview</h3>
            {loading ? (
              <p>Loading progress...</p>
            ) : (
              <div className="progress-list">
                {allProgress.length === 0 ? (
                  <p>No progress data available yet.</p>
                ) : (
                  allProgress.map((p) => (
                    <div key={p._id} className="progress-card">
                      <h4>{p.module?.title || 'Module'}</h4>
                      <div className="progress-stats">
                        <span>Student: {p.child?.name || 'Unknown'}</span>
                        <span>Score: {p.score || p.completion || 0}%</span>
                        <span>Completion: {p.completion || 0}%</span>
                        <span>Date: {new Date(p.createdAt).toLocaleDateString()}</span>
                        <span>Type: {p.module?.type || 'lesson'}</span>
                      </div>
                      {(p.submissionText || p.notes) && (
                        <div className="submission-box">
                          <div className="submission-title">Student submission</div>
                          <div className="submission-text">{p.submissionText || p.notes}</div>
                        </div>
                      )}
                      {p.educatorFeedback && (
                        <div className="submission-box">
                          <div className="submission-title">Educator feedback</div>
                          <div className="submission-text">{p.educatorFeedback}</div>
                        </div>
                      )}
                      {p.module?.type === 'assignment' && (
                        <>
                          <div className="form-group">
                            <label>Feedback</label>
                            <textarea
                              rows="3"
                              value={markFeedback[p._id] ?? p.educatorFeedback ?? ''}
                              onChange={(e) => setMarkFeedback({ ...markFeedback, [p._id]: e.target.value })}
                              placeholder="Write feedback for the student"
                            />
                          </div>
                          <div className="review-row">
                            <div className="field-group-inline">
                              <label className="field-label-inline">Set score</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={markScores[p._id] ?? p.score ?? 0}
                                onChange={(e) => setMarkScores({ ...markScores, [p._id]: e.target.value })}
                              />
                            </div>
                            <button type="button" className="btn-secondary" onClick={() => handleMarkScore(p)}>
                              Mark assignment
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EducatorDashboard;
