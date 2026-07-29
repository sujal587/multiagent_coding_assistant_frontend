import React, { useState, useEffect } from 'react';
import { GitFork, Database, Inbox, RefreshCw, Trash2 } from 'lucide-react';
import { API_BASE } from '../config';

export default function RepositoriesView({ user }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingCol, setDeletingCol] = useState(null);
  const [error, setError] = useState('');

  const fetchRepos = async () => {
    if (!user?.email) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/repos?user_email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (data.repos) setRepos(data.repos);
      else setError(data.error || 'Failed to fetch repositories');
    } catch (e) {
      setError('Could not connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRepo = async (collectionName, repoName) => {
    if (!window.confirm(`Are you sure you want to delete indexed repository "${repoName}"?`)) return;
    setDeletingCol(collectionName);
    try {
      const res = await fetch(`${API_BASE}/repos/${encodeURIComponent(collectionName)}?user_email=${encodeURIComponent(user.email)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.status === 'deleted') {
        setRepos(prev => prev.filter(r => r.collection !== collectionName));
      } else {
        alert(`Delete failed: ${data.error || 'Unknown error'}`);
      }
    } catch (e) {
      alert(`Network error deleting repository: ${e.message}`);
    } finally {
      setDeletingCol(null);
    }
  };

  useEffect(() => {
    fetchRepos();
  }, [user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Database size={20} style={{ color: 'var(--color-primary)' }} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              My Knowledge Base
            </h2>
          </div>
          <button
            className="btn-outline"
            onClick={fetchRepos}
            disabled={loading}
            style={{ fontSize: '0.8rem', padding: '6px 12px' }}
          >
            <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Indexed GitHub repositories available to your multi-agent coding pipeline. Each knowledge base is strictly isolated to your account.
        </p>
      </div>

      {/* Repos List */}
      <div className="card">
        <div className="card-title">
          <span>Indexed Repositories</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {repos.length} repository{repos.length !== 1 ? 'ies' : ''}
          </span>
        </div>

        {!user?.email ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            <GitFork size={28} style={{ opacity: 0.4, marginBottom: '8px' }} />
            <div>Please sign in with Google to view your indexed repositories.</div>
          </div>
        ) : loading ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            <div className="spinner" style={{ margin: '0 auto 8px' }} />
            <div>Loading your repositories...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--color-error)', fontSize: '0.85rem' }}>
            {error}
          </div>
        ) : repos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <Inbox size={28} style={{ opacity: 0.4 }} />
            <div>No repositories indexed yet.</div>
            <div style={{ fontSize: '0.78rem' }}>Enter any GitHub URL when starting a task to index its code context automatically.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {repos.map((r, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <GitFork size={16} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {r.repo_name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {r.collection}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="badge-status badge-completed">Indexed</span>
                  <button
                    className="btn-outline"
                    onClick={() => handleDeleteRepo(r.collection, r.repo_name)}
                    disabled={deletingCol === r.collection}
                    style={{ color: 'var(--color-error)', padding: '5px 10px', fontSize: '0.75rem', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    title="Delete repository knowledge base"
                  >
                    <Trash2 size={13} />
                    {deletingCol === r.collection ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
