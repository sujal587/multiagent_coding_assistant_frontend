import React, { useState } from 'react';
import LiveLogs from './LiveLogs';
import SandboxConsole from './SandboxConsole';
import { CheckCircle2, AlertCircle, Code, ArrowLeft, Copy, Check } from 'lucide-react';

export default function TaskDetailsView({ task, onBack, logs, codes = {}, finalScript = '', currentStatus = 'idle' }) {
  const [copied, setCopied] = useState(false);

  const getStepStatus = (agentId) => {
    if (currentStatus === 'idle') return task?.status || 'Waiting';
    if (currentStatus === 'running') {
      if (agentId === 'planner' || agentId === 'coder') return 'Running';
      return 'Waiting';
    }
    if (currentStatus === 'needs_approval') {
      if (agentId === 'approval') return 'Running';
      if (['planner', 'coder', 'reviewer', 'debugger', 'testing'].includes(agentId)) return 'Completed';
      return 'Waiting';
    }
    if (currentStatus === 'done') return 'Completed';
    if (currentStatus === 'failed') return 'Failed';
    return task?.status || 'Waiting';
  };

  const steps = [
    { id: 'planner', name: 'Planner' },
    { id: 'coder', name: 'Coder' },
    { id: 'reviewer', name: 'Reviewer' },
    { id: 'debugger', name: 'Debugger' },
    { id: 'testing', name: 'Testing' },
    { id: 'approval', name: 'Approval' },
    { id: 'github_pr', name: 'GitHub PR' },
  ];

  const codeContent = finalScript || (Object.keys(codes).length > 0 ? JSON.stringify(codes, null, 2) : '');

  const handleCopy = () => {
    if (!codeContent) return;
    navigator.clipboard.writeText(codeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Back Button & Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="btn-outline" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Task Details: {task?.id || 'No Task Selected'}
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {task?.task || 'No active task description.'}
          </span>
        </div>
      </div>

      {/* Grid: Workflow Progress + Live Logs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Left: Workflow Progress */}
        <div className="card">
          <div className="card-title">
            <span>Task Execution Workflow</span>
            <span className={`badge-status badge-${(task?.status || currentStatus).toLowerCase()}`}>
              {task?.status || currentStatus}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {steps.map((step) => {
              const status = getStepStatus(step.id);

              return (
                <div
                  key={step.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{step.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {status === 'Running' && <div className="spinner" />}
                    {status === 'Completed' && <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />}
                    {status === 'Failed' && <AlertCircle size={16} style={{ color: 'var(--color-error)' }} />}
                    <span className={`badge-status badge-${status.toLowerCase()}`}>
                      {status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Live Logs */}
        <LiveLogs logs={logs} />
      </div>

      {/* Bottom: Generated Code Solution & Copy Button */}
      <div className="card" style={{ border: '1px solid var(--color-success)', backgroundColor: '#0B0F19' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)' }}>
            <Code size={18} />
            Generated Output & Code Files (`ai_generated_solution.py`)
          </span>

          {codeContent && (
            <button className="btn-indigo" onClick={handleCopy} style={{ fontSize: '0.78rem', padding: '6px 14px' }}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          )}
        </div>

        <div style={{
          backgroundColor: '#000000',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.85rem',
          color: '#A7F3D0',
          maxHeight: '350px',
          overflowY: 'auto',
          whiteSpace: 'pre-wrap'
        }}>
          {codeContent || '// No generated code output available yet for this task.'}
        </div>
      </div>

      {/* Code Execution Sandbox Console */}
      {codeContent && (
        <SandboxConsole code={codeContent} />
      )}
    </div>
  );
}
