import React from 'react';
import { Brain, Code, CheckCircle, AlertTriangle, GitPullRequest, ArrowRight, Play, Cpu } from 'lucide-react';

export default function AgentGraph({ status, reason }) {
  const nodes = [
    { id: 'input', label: 'User Task', icon: Cpu, desc: 'Task Prompt & Repo URL' },
    { id: 'planner', label: 'Planner Agent', icon: Brain, desc: 'Decomposes Architecture' },
    { id: 'coder', label: 'Coder Agent', icon: Code, desc: 'Generates Implementation' },
    { id: 'approval', label: 'HITL Approval', icon: AlertTriangle, desc: 'Human Verification Gate' },
    { id: 'pr', label: 'PR Creator', icon: GitPullRequest, desc: 'Final Deliverable & PR' }
  ];

  const getStepState = (nodeId) => {
    if (status === 'idle') return 'idle';
    if (status === 'running') {
      if (nodeId === 'input' || nodeId === 'planner' || nodeId === 'coder') return 'active';
      return 'idle';
    }
    if (status === 'needs_approval') {
      if (nodeId === 'approval') return 'pending_approval';
      if (nodeId === 'pr') return 'idle';
      return 'completed';
    }
    if (status === 'done') return 'completed';
    return 'idle';
  };

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Brain style={{ color: 'var(--color-primary)' }} size={20} />
          Agent Execution Workflow Graph
        </h3>
        <span className={`badge badge-${status}`}>
          {status === 'running' && '⚙️ Graph Executing...'}
          {status === 'needs_approval' && '⚠️ Pending Human Approval'}
          {status === 'done' && '✅ Completed'}
          {status === 'idle' && '⏸️ Ready'}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '12px',
        position: 'relative'
      }}>
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const nodeState = getStepState(node.id);

          let borderStyle = '1px solid rgba(255, 255, 255, 0.1)';
          let bgStyle = 'rgba(255, 255, 255, 0.02)';
          let iconColor = 'var(--text-muted)';
          let glowEffect = 'none';

          if (nodeState === 'active') {
            borderStyle = '1px solid var(--color-cyan)';
            bgStyle = 'rgba(6, 182, 212, 0.1)';
            iconColor = 'var(--color-cyan)';
            glowEffect = '0 0 15px rgba(6, 182, 212, 0.4)';
          } else if (nodeState === 'pending_approval') {
            borderStyle = '1px solid var(--color-amber)';
            bgStyle = 'rgba(245, 158, 11, 0.15)';
            iconColor = 'var(--color-amber)';
            glowEffect = '0 0 20px rgba(245, 158, 11, 0.5)';
          } else if (nodeState === 'completed') {
            borderStyle = '1px solid var(--color-emerald)';
            bgStyle = 'rgba(16, 185, 129, 0.08)';
            iconColor = 'var(--color-emerald)';
          }

          return (
            <div
              key={node.id}
              style={{
                background: bgStyle,
                border: borderStyle,
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                boxShadow: glowEffect,
                transition: 'all 0.3s ease',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Icon size={22} style={{ color: iconColor }} />
                {nodeState === 'completed' && <CheckCircle size={16} style={{ color: 'var(--color-emerald)' }} />}
                {nodeState === 'active' && <span style={{ fontSize: '0.7rem', color: 'var(--color-cyan)' }}>RUNNING</span>}
                {nodeState === 'pending_approval' && <span style={{ fontSize: '0.7rem', color: 'var(--color-amber)' }}>WAITING</span>}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>{node.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '2px' }}>{node.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
