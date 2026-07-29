import React from 'react';
import { LayoutDashboard, PlusCircle, History, GitFork, ShieldCheck, Settings, Cpu } from 'lucide-react';
import GoogleAuth from './GoogleAuth';

export default function Sidebar({ activeTab, setActiveTab, backendConnected, user, setUser }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new_task', label: 'New Task', icon: PlusCircle },
    { id: 'history', label: 'Task History', icon: History },
    { id: 'repositories', label: 'Repositories', icon: GitFork },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const connections = [
    { name: 'Backend', connected: backendConnected },
    { name: 'Groq', connected: true },
    { name: 'Qdrant', connected: true },
    { name: 'Postgres', connected: true },
    { name: 'GitHub', connected: true },
  ];

  return (
    <aside style={{
      width: '250px',
      height: '100vh',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border-color)',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '20px 16px',
      zIndex: 30
    }}>
      {/* Top Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', paddingLeft: '4px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            backgroundColor: 'var(--border-color)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)'
          }}>
            <Cpu size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>
              Multi-Agent
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
              Multi-Agent Coding Assistant
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isActive ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                  border: 'none',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} style={{ color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)' }} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Connections Status & Google User Profile */}
      <div style={{
        paddingTop: '16px',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {/* Google Authentication Component in Left Sidebar Bottom */}
        <GoogleAuth user={user} setUser={setUser} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Connection Status
          </div>
          {connections.map((c) => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: c.connected ? 'var(--color-success)' : 'var(--color-error)'
              }} />
              <span>{c.name} Connected</span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          Version v1.0
        </div>
      </div>
    </aside>
  );
}
