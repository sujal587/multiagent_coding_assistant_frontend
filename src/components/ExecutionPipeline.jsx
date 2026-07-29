import React from 'react';
import { Brain, Code, Eye, Bug, TestTube, ShieldCheck, GitPullRequest, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ExecutionPipeline({ currentStatus }) {
  const agents = [
    { id: 'planner', name: 'Planner', icon: Brain },
    { id: 'coder', name: 'Coder', icon: Code },
    { id: 'reviewer', name: 'Reviewer', icon: Eye },
    { id: 'debugger', name: 'Debugger', icon: Bug },
    { id: 'testing', name: 'Testing', icon: TestTube },
    { id: 'approval', name: 'Approval', icon: ShieldCheck },
    { id: 'github_pr', name: 'GitHub PR', icon: GitPullRequest },
  ];

  const getAgentStatus = (agentId) => {
    if (currentStatus === 'idle') return 'Waiting';
    if (currentStatus === 'running') {
      if (agentId === 'planner' || agentId === 'coder') return 'Running';
      if (agentId === 'reviewer') return 'Waiting';
      return 'Waiting';
    }
    if (currentStatus === 'needs_approval') {
      if (agentId === 'approval') return 'Running';
      if (['planner', 'coder', 'reviewer', 'debugger', 'testing'].includes(agentId)) return 'Completed';
      return 'Waiting';
    }
    if (currentStatus === 'done') return 'Completed';
    if (currentStatus === 'failed') return 'Failed';
    return 'Waiting';
  };

  return (
    <div className="card" style={{ flex: 1 }}>
      <div className="card-title">
        <span>Execution Pipeline</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
          7 Automated Steps
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {agents.map((agent) => {
          const Icon = agent.icon;
          const status = getAgentStatus(agent.id);

          return (
            <div
              key={agent.id}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={16} style={{ color: 'var(--text-secondary)' }} />
                <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{agent.name}</span>
              </div>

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
  );
}
