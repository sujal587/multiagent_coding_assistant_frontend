import React, { useState } from 'react';
import { Terminal, Play, CheckCircle2, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { API_BASE } from '../config';

export default function SandboxConsole({ code, initialOutput }) {
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState(initialOutput || {
    status: 'not_run',
    stdout: '',
    stderr: '',
    execution_time_ms: 0,
  });

  const handleRunSandbox = async () => {
    if (!code || !code.trim()) return;
    setRunning(true);
    try {
      const res = await fetch(`${API_BASE}/sandbox`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      setOutput(data);
    } catch (e) {
      setOutput({
        status: 'error',
        stdout: '',
        stderr: `Network Error: ${e.message}`,
        execution_time_ms: 0,
      });
    } finally {
      setRunning(false);
    }
  };

  const getStatusBadge = () => {
    switch (output?.status) {
      case 'success':
        return (
          <span className="badge-status badge-completed" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle2 size={12} /> Executed Successfully
          </span>
        );
      case 'error':
        return (
          <span className="badge-status badge-failed" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <AlertCircle size={12} /> Execution Error
          </span>
        );
      case 'timeout':
        return (
          <span className="badge-status badge-waiting" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={12} /> Execution Timeout
          </span>
        );
      default:
        return (
          <span className="badge-status badge-waiting">
            Ready to Run
          </span>
        );
    }
  };

  return (
    <div className="card" style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
      {/* Header Bar */}
      <div className="card-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Terminal size={18} style={{ color: 'var(--color-primary)' }} />
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Code Execution Sandbox</span>
          {getStatusBadge()}
          {output?.execution_time_ms > 0 && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              ⏱️ {output.execution_time_ms} ms
            </span>
          )}
        </div>

        <button
          className="btn-indigo"
          onClick={handleRunSandbox}
          disabled={running || !code?.trim()}
          style={{ fontSize: '0.78rem', padding: '6px 14px' }}
        >
          {running ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Play size={14} />}
          {running ? 'Executing...' : 'Run Code'}
        </button>
      </div>

      {/* Terminal Output Console */}
      <div style={{
        backgroundColor: '#090D16',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        minHeight: '100px',
        maxHeight: '260px',
        overflowY: 'auto',
        color: '#E2E8F0',
      }}>
        {output?.stdout && (
          <div style={{ marginBottom: output?.stderr ? '10px' : '0' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Standard Output (stdout)</div>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#A7F3D0' }}>{output.stdout}</pre>
          </div>
        )}

        {output?.stderr && (
          <div>
            <div style={{ color: 'var(--color-error)', fontSize: '0.7rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Standard Error (stderr)</div>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#FCA5A5' }}>{output.stderr}</pre>
          </div>
        )}

        {!output?.stdout && !output?.stderr && (
          <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.8rem' }}>
            {output?.status === 'not_run'
              ? 'Click "Run Code" to execute this script in an isolated Python sandbox.'
              : '(Process finished with no console output)'}
          </div>
        )}
      </div>
    </div>
  );
}
