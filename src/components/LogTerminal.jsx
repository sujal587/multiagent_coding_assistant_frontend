import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2 } from 'lucide-react';

export default function LogTerminal({ logs = [], onClear }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '220px' }}>
      <div style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border-glass)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(10, 12, 22, 0.7)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          <Terminal size={16} style={{ color: 'var(--color-cyan)' }} />
          Live Agent Execution Terminal Logs
        </div>
        <button className="btn-secondary" onClick={onClear} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
          <Trash2 size={12} /> Clear Logs
        </button>
      </div>

      <div
        ref={containerRef}
        style={{
        flex: 1,
        background: '#070913',
        padding: '12px 16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        color: '#38bdf8',
        overflowY: 'auto',
        maxHeight: '260px',
        borderRadius: '0 0 16px 16px'
      }}>
        {logs.length === 0 ? (
          <div style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>
            System ready. Initiate a task to view execution logs...
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} style={{ marginBottom: '4px', wordBreak: 'break-all', opacity: 0.9 }}>
              <span style={{ color: 'var(--text-dim)', marginRight: '8px' }}>[{log.timestamp}]</span>
              <span style={{
                color: log.type === 'error' ? '#f43f5e' : log.type === 'warn' ? '#f59e0b' : log.type === 'success' ? '#10b981' : '#38bdf8'
              }}>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
