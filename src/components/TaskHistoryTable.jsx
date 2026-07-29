import React, { useState } from 'react';
import { Eye, Inbox, X, Code, Copy, Check, ExternalLink, Trash2 } from 'lucide-react';

function TaskOutputModal({ task, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!task.finalScript) return;
    navigator.clipboard.writeText(task.finalScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        backgroundColor: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '820px',
          maxHeight: '85vh',
          overflowY: 'auto',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 20px',
          borderBottom: '1px solid var(--border-color)',
          position: 'sticky', top: 0, backgroundColor: 'var(--bg-card)', zIndex: 10,
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
              Task Output
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
              {task.id}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Task Query */}
          <div style={{
            backgroundColor: 'var(--bg-app)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Task Query
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {task.task}
            </div>
          </div>

          {/* Meta row */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span className={`badge-status badge-${(task.status || '').toLowerCase()}`}>
              {task.status}
            </span>
            {task.repository && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                📁 {task.repository}
              </span>
            )}
            {task.created && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                🕐 {task.created}
              </span>
            )}
            {task.prUrl && (
              <a
                href={task.prUrl} target="_blank" rel="noreferrer"
                style={{ fontSize: '0.78rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
              >
                <ExternalLink size={12} /> Open GitHub PR
              </a>
            )}
          </div>

          {/* Generated Code Output */}
          <div style={{
            border: '1px solid var(--color-success)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 14px',
              backgroundColor: 'rgba(16,185,129,0.08)',
              borderBottom: '1px solid var(--color-success)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: 600 }}>
                <Code size={15} /> Generated Output
              </div>
              {task.finalScript && (
                <button className="btn-indigo" onClick={handleCopy} style={{ fontSize: '0.75rem', padding: '5px 12px' }}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
            <pre style={{
              backgroundColor: '#000',
              color: '#A7F3D0',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
              padding: '16px',
              margin: 0,
              overflowX: 'auto',
              maxHeight: '380px',
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
            }}>
              {task.finalScript || '// No output available for this task.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TaskHistoryTable({ tasks = [], onDeleteTask, onClearHistory }) {
  const [modalTask, setModalTask] = useState(null);

  return (
    <>
      {modalTask && <TaskOutputModal task={modalTask} onClose={() => setModalTask(null)} />}

      <div className="card" style={{ flex: 1 }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Task History</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              ({tasks.length} Execution{tasks.length !== 1 ? 's' : ''})
            </span>
          </div>

          {tasks.length > 0 && onClearHistory && (
            <button
              className="btn-outline"
              onClick={onClearHistory}
              style={{ fontSize: '0.75rem', padding: '4px 10px', color: 'var(--color-error)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
              title="Clear all task history"
            >
              <Trash2 size={12} /> Clear History
            </button>
          )}
        </div>

        {tasks.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)',
            fontSize: '0.88rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'
          }}>
            <Inbox size={28} style={{ opacity: 0.5 }} />
            <div>No tasks executed yet. Start your first multi-agent coding task above!</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Task Description</th>
                  <th>Repository</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {t.id.slice(0, 12)}...
                    </td>
                    <td style={{ fontWeight: 500, maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.task}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      {t.repository || 'Local Context'}
                    </td>
                    <td>
                      <span className={`badge-status badge-${(t.status || '').toLowerCase()}`}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {t.created || 'Just now'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          className="btn-outline"
                          onClick={() => setModalTask(t)}
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          title="View task output details"
                        >
                          <Eye size={12} /> View
                        </button>
                        {onDeleteTask && (
                          <button
                            className="btn-outline"
                            onClick={() => onDeleteTask(t.id)}
                            style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--color-error)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                            title="Delete this task history entry"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
