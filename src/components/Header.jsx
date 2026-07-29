import React from 'react';
import { Moon, Bell } from 'lucide-react';

export default function Header({ title = 'Dashboard', user }) {
  return (
    <header className="top-header">
      <div>
        <h1 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {title}
        </h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Welcome back.'}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="btn-outline" style={{ padding: '8px', borderRadius: '50%' }} title="Dark Mode Active">
          <Moon size={16} style={{ color: 'var(--text-secondary)' }} />
        </button>

        <button className="btn-outline" style={{ padding: '8px', borderRadius: '50%' }} title="Notifications">
          <Bell size={16} style={{ color: 'var(--text-secondary)' }} />
        </button>
      </div>
    </header>
  );
}
