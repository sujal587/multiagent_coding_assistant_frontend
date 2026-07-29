import React from 'react';
import { Server } from 'lucide-react';

export default function SystemStatusCard({ backendConnected }) {
  const systemServices = [
    { name: 'API Server', status: backendConnected ? 'Online' : 'Offline', online: backendConnected },
    { name: 'Database', status: 'Connected', online: true },
    { name: 'Vector DB', status: 'Connected', online: true },
    { name: 'GitHub API', status: 'Connected', online: true },
    { name: 'LLM (Groq)', status: 'Connected', online: true },
  ];

  return (
    <div className="card" style={{ width: '320px' }}>
      <div className="card-title">
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Server size={16} style={{ color: 'var(--text-secondary)' }} />
          System Status
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {systemServices.map((s) => (
          <div
            key={s.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-app)',
              border: '1px solid var(--border-color)',
              fontSize: '0.85rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: s.online ? 'var(--color-success)' : 'var(--color-error)',
                  boxShadow: s.online ? '0 0 6px rgba(34, 197, 94, 0.4)' : 'none'
                }}
              />
              <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{s.name}</span>
            </div>

            <span style={{ fontSize: '0.8rem', color: s.online ? 'var(--color-success)' : 'var(--color-error)' }}>
              {s.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
