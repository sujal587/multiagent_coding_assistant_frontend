import React, { useState } from 'react';
import { Code, FileText, Copy, Check, ExternalLink, GitPullRequest } from 'lucide-react';

export default function CodeViewer({ codes = {}, finalScript = '', prUrl = '' }) {
  const fileKeys = Object.keys(codes);
  const [activeTab, setActiveTab] = useState(fileKeys.length > 0 ? fileKeys[0] : 'final_script');
  const [copied, setCopied] = useState(false);

  const getActiveContent = () => {
    if (activeTab === 'final_script') return finalScript || '// No script generated yet.';
    return codes[activeTab] || '// Empty file content.';
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '350px' }}>
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border-glass)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', maxWidth: '80%' }}>
          {fileKeys.map((fileName) => (
            <button
              key={fileName}
              onClick={() => setActiveTab(fileName)}
              className="btn-secondary"
              style={{
                fontSize: '0.8rem',
                padding: '6px 12px',
                background: activeTab === fileName ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                borderColor: activeTab === fileName ? 'var(--color-primary)' : 'var(--border-glass)',
                color: activeTab === fileName ? '#ffffff' : 'var(--text-muted)',
              }}
            >
              <FileText size={14} /> {fileName}
            </button>
          ))}

          {finalScript && (
            <button
              onClick={() => setActiveTab('final_script')}
              className="btn-secondary"
              style={{
                fontSize: '0.8rem',
                padding: '6px 12px',
                background: activeTab === 'final_script' ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                borderColor: activeTab === 'final_script' ? 'var(--color-accent)' : 'var(--border-glass)',
                color: activeTab === 'final_script' ? '#ffffff' : 'var(--text-muted)',
              }}
            >
              <Code size={14} /> Final Script
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {prUrl && (
            <a
              href={prUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ padding: '6px 12px', fontSize: '0.8rem', textDecoration: 'none' }}
            >
              <GitPullRequest size={14} /> Open PR <ExternalLink size={12} />
            </a>
          )}
          <button className="btn-secondary" onClick={handleCopy} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
            {copied ? <Check size={14} style={{ color: 'var(--color-emerald)' }} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="code-container" style={{ flex: 1, borderRadius: '0 0 16px 16px', border: 'none' }}>
        <div className="code-body" style={{ height: '100%', minHeight: '300px' }}>
          {getActiveContent()}
        </div>
      </div>
    </div>
  );
}
