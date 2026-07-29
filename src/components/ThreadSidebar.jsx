import React from 'react';
import { Plus, MessageSquare, Cpu, Server, Activity, ChevronRight } from 'lucide-react';

export default function ThreadSidebar({ threads = [], currentThreadId, onSelectThread, onNewThread, backendConnected }) {
  return (
    <aside className="sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '16px', borderBottom: '1px solid var(--border-glass)' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
          padding: '10px',
          borderRadius: '12px',
          display: 'flex',
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)'
        }}>
          <Cpu size={24} color="#fff" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, background: 'linear-gradient(90deg, #fff, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            MultiAgent
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Coding Assistant v1.0</span>
        </div>
      </div>

      <button className="btn-primary" onClick={onNewThread} style={{ width: '100%', justifyContent: 'center' }}>
        <Plus size={18} /> New Task Thread
      </button>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Recent Task Threads ({threads.length})
        </div>

        {threads.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
            No task threads yet. Start a new task!
          </div>
        ) : (
          threads.map((t) => (
            <div
              key={t.id}
              onClick={() => onSelectThread(t.id)}
              className="glass-card"
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                background: currentThreadId === t.id ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                borderColor: currentThreadId === t.id ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {t.task || 'Untitled Task'}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                  ID: {t.id.slice(0, 8)}...
                </div>
              </div>
              <ChevronRight size={14} style={{ color: 'var(--text-dim)' }} />
            </div>
          ))
        )}
      </div>

      <div style={{
        paddingTop: '16px',
        borderTop: '1px solid var(--border-glass)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '0.8rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Server size={14} style={{ color: 'var(--text-muted)' }} />
          <span>Backend (7860):</span>
        </div>
        <span className={backendConnected ? 'badge badge-connected' : 'badge badge-disconnected'}>
          <Activity size={10} />
          {backendConnected ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
    </aside>
  );
}
