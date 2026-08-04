import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Search } from 'lucide-react';

export default function LiveLogs({ logs = [] }) {
  const [filter, setFilter] = useState('');
  const logsContainerRef = useRef(null);
  const logsEndRef = useRef(null);

  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = logs.filter((l) =>
    l.message.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="card-title">
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={16} style={{ color: 'var(--text-secondary)' }} />
          Live Execution Logs
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {logs.length} entries
        </span>
      </div>

      <div
        ref={logsContainerRef}
        style={{
        flex: 1,
        backgroundColor: '#000000',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 14px',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        color: '#E2E8F0',
        minHeight: '240px',
        maxHeight: '340px',
        overflowY: 'auto',
        marginBottom: '12px'
      }}>
        {filteredLogs.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: '12px 0' }}>
            {logs.length === 0
              ? 'No execution logs yet. Start a task to stream agent logs...'
              : 'No log entries match the filter filter criteria.'}
          </div>
        ) : (
          filteredLogs.map((l, i) => (
            <div key={i} style={{ marginBottom: '6px', lineHeight: 1.5 }}>
              <span style={{ color: 'var(--text-muted)', marginRight: '10px' }}>[{l.timestamp}]</span>
              <span style={{
                color: l.type === 'error' ? 'var(--color-error)' : l.type === 'warn' ? 'var(--color-warning)' : l.type === 'success' ? 'var(--color-success)' : '#E2E8F0'
              }}>
                {l.message}
              </span>
            </div>
          ))
        )}
        <div ref={logsEndRef} />
      </div>

      <div style={{ position: 'relative' }}>
        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="form-input"
          style={{ width: '100%', paddingLeft: '32px', fontSize: '0.8rem' }}
          placeholder="Filter logs..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
    </div>
  );
}
