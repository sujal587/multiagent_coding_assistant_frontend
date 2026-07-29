import React from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export default function ApprovalDialog({ isOpen, onApprove, onReject, loading, detectedReason }) {
  if (!isOpen) return null;

  const detectedItems = [
    'os.remove()',
    'subprocess.call()',
    'DROP TABLE'
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-warning)'
          }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Approval Required
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Potentially dangerous code has been detected. Review before proceeding.
            </p>
          </div>
        </div>

        {detectedReason && (
          <div style={{
            backgroundColor: 'var(--bg-app)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            marginBottom: '14px',
            fontSize: '0.85rem',
            color: 'var(--color-warning)'
          }}>
            <strong>Detection trigger:</strong> {detectedReason}
          </div>
        )}

        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
            Flagged Code Instructions:
          </div>
          <div style={{
            backgroundColor: '#000000',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            {detectedItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-error)' }}>
                <AlertTriangle size={12} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn-outline" onClick={onReject} disabled={loading}>
            Reject
          </button>
          <button className="btn-indigo" onClick={onApprove} disabled={loading}>
            {loading ? <div className="spinner" /> : null}
            {loading ? 'Processing...' : 'Approve & Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
