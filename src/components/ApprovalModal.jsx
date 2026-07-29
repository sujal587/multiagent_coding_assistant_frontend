import React from 'react';
import { AlertTriangle, Check, X, ShieldAlert, Code } from 'lucide-react';

export default function ApprovalModal({ isOpen, reason, finalScript, onApprove, onReject, loading }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            background: 'rgba(245, 158, 11, 0.2)',
            padding: '10px',
            borderRadius: '12px',
            color: 'var(--color-amber)',
            display: 'flex'
          }}>
            <ShieldAlert size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fef3c7' }}>Human Approval Required</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>The LangGraph execution was interrupted for human review.</p>
          </div>
        </div>

        <div style={{
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: '10px',
          padding: '12px 16px',
          marginBottom: '16px',
          fontSize: '0.9rem',
          color: '#fde68a'
        }}>
          <strong>Reason:</strong> {reason || 'Action requires user permission before proceeding.'}
        </div>

        {finalScript && (
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Code size={14} /> Proposed Execution Script / Changes Preview:
            </label>
            <div className="code-container" style={{ maxHeight: '200px' }}>
              <div className="code-body">{finalScript}</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
          <button
            className="btn-danger"
            onClick={onReject}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <X size={18} /> Reject Execution
          </button>

          <button
            className="btn-success"
            onClick={onApprove}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Check size={18} /> {loading ? 'Approving...' : 'Approve & Proceed'}
          </button>
        </div>
      </div>
    </div>
  );
}
