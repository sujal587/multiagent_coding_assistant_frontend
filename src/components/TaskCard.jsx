import React from 'react';
import { Play } from 'lucide-react';

export default function TaskCard({
  task,
  setTask,
  repoUrl,
  setRepoUrl,
  branchName,
  setBranchName,
  onStartTask,
  loading
}) {
  return (
    <div className="card">
      <div className="card-title">Create New Task</div>

      <form onSubmit={onStartTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="form-group">
          <label className="form-label">Task Description</label>
          <textarea
            className="form-textarea"
            rows={4}
            placeholder="Describe the feature, bug fix, or refactoring task for the multi-agent software engineer..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Repository URL <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional — enables GitHub PR)</span></label>
            <input
              type="text"
              className="form-input"
              placeholder="https://github.com/user/repository"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Branch Name <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
            <input
              type="text"
              className="form-input"
              placeholder="main or feature/agent-update"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button type="submit" className="btn-indigo" disabled={loading || !task.trim()}>
            {loading ? <div className="spinner" /> : <Play size={16} />}
            {loading ? 'Starting Task...' : 'Start Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
