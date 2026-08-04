import React, { useState, useEffect } from 'react';
import { Code, Copy, Check, ExternalLink } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TaskCard from './components/TaskCard';
import ExecutionPipeline from './components/ExecutionPipeline';
import LiveLogs from './components/LiveLogs';
import TaskHistoryTable from './components/TaskHistoryTable';
import SystemStatusCard from './components/SystemStatusCard';
import ApprovalDialog from './components/ApprovalDialog';
import RepositoriesView from './components/RepositoriesView';
import TaskDetailsView from './components/TaskDetailsView';
import SandboxConsole from './components/SandboxConsole';
import { API_BASE } from './config';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);

  // Task form state
  const [taskInput, setTaskInput] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [branchName, setBranchName] = useState('');

  // Execution state
  const [status, setStatus] = useState('idle'); // idle, running, needs_approval, done, failed
  const [currentThreadId, setCurrentThreadId] = useState('');
  const [approvalReason, setApprovalReason] = useState('');
  const [logs, setLogs] = useState([]);
  const [codes, setCodes] = useState({});
  const [finalScript, setFinalScript] = useState('');
  const [prUrl, setPrUrl] = useState('');
  const [sandboxOutput, setSandboxOutput] = useState(null);
  const [tasksHistory, setTasksHistory] = useState([]);
  const [copied, setCopied] = useState(false);

  const [backendConnected, setBackendConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs((prev) => [...prev, { timestamp, message, type }]);
  };

  // Always scroll to top on mount and tab change
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab]);

  // User-scoped localStorage Task History Sync
  const getUserStorageKey = () => {
    return user?.email ? `tasks_history_${user.email}` : 'tasks_history_guest';
  };

  useEffect(() => {
    const key = getUserStorageKey();
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setTasksHistory(JSON.parse(saved));
      } catch (e) {
        setTasksHistory([]);
      }
    } else {
      setTasksHistory([]);
    }
  }, [user]);

  const saveTasksHistory = (updaterOrArray) => {
    setTasksHistory(prev => {
      const newHistory = typeof updaterOrArray === 'function'
        ? updaterOrArray(prev)
        : updaterOrArray;
      const key = user?.email ? `tasks_history_${user.email}` : 'tasks_history_guest';
      localStorage.setItem(key, JSON.stringify(newHistory));
      return newHistory;
    });
  };

  // Check Backend Health
  const checkBackendHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/`, { method: 'GET' });
      setBackendConnected(res.ok);
    } catch (err) {
      setBackendConnected(false);
    }
  };

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyCode = () => {
    const codeToCopy = finalScript || Object.values(codes).join('\n\n');
    if (!codeToCopy) return;
    navigator.clipboard.writeText(codeToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartTask = async (e) => {
    if (e) e.preventDefault();
    if (!taskInput.trim()) return;

    const userPrefix = user?.email ? user.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '_') : 'guest';
    const threadId = `usr_${userPrefix}_th_${Date.now().toString(36)}`;
    setCurrentThreadId(threadId);

    const newTaskEntry = {
      id: threadId,
      task: taskInput.trim(),
      repository: repoUrl.trim(),
      user: user?.email || 'Guest User',
      status: 'Running',
      created: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    saveTasksHistory([newTaskEntry, ...tasksHistory.filter((t) => t.id !== threadId)]);
    setLoading(true);
    setStatus('running');
    setFinalScript('');
    setCodes({});
    setSandboxOutput(null);
    addLog(`🚀 Initiating SSE streaming pipeline (Thread: ${threadId})...`, 'info');
    if (user?.email) addLog(`Authenticated User: ${user.name} (${user.email})`, 'info');
    addLog(`Task: "${taskInput.trim()}"`, 'info');
    if (repoUrl.trim()) addLog(`Target Repo: ${repoUrl.trim()}`, 'info');

    const agentLabels = {
      repo_ingest: '📦 Repo Ingest', planner: '🗺️ Planner',
      retrieval: '🔍 Retrieval (Hybrid RAG)', coder: '💻 Coder',
      reviewer: '🔎 Reviewer', debugger: '🐛 Debugger',
      testing: '🧪 Testing (Sandbox)', merger: '🔗 Merger',
      approval: '⏸️ Approval Gate', github_pr: '🚀 GitHub PR Agent',
    };

    try {
      const response = await fetch(`${API_BASE}/run/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: taskInput.trim(),
          repo_url: repoUrl.trim(),
          thread_id: threadId,
          user_email: user?.email || '',
          user_name: user?.name || '',
          enable_pr: repoUrl.trim().length > 0,
          branch_name: branchName.trim() || 'main',
        }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status} — ${response.statusText}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          let event;
          try { event = JSON.parse(line.slice(6)); } catch { continue; }

          if (event.type === 'stream_start') {
            addLog(`📡 Stream connected — pipeline started`, 'info');
          } else if (event.type === 'agent_start') {
            addLog(`▶ ${agentLabels[event.agent] || event.agent} started...`, 'info');
          } else if (event.type === 'agent_end') {
            addLog(`✅ ${agentLabels[event.agent] || event.agent} completed`, 'success');
          } else if (event.type === 'subtasks') {
            addLog(`📋 Planner created ${Object.keys(event.data || {}).length} subtask(s)`, 'info');
          } else if (event.type === 'code_generated') {
            addLog(`💾 Coder generated ${event.count} code file(s)`, 'info');
          } else if (event.type === 'needs_approval') {
            setLoading(false);
            setStatus('needs_approval');
            setApprovalReason(event.reason || 'Potentially dangerous code action detected.');
            setFinalScript(event.final_script || '');
            addLog(`⚠️ Human approval required: ${event.reason}`, 'warn');
            addLog(`⏱️ Pipeline ran for ${(event.pipeline_time_ms / 1000).toFixed(1)}s`, 'info');
            saveTasksHistory(prev => prev.map(t => t.id === threadId ? { ...t, status: 'Approval Required' } : t));
          } else if (event.type === 'done') {
            setLoading(false);
            setStatus('done');
            const generatedCode = event.final_script || (event.codes ? Object.values(event.codes).join('\n\n') : '');
            setCodes(event.codes || {});
            setFinalScript(generatedCode);
            setPrUrl(event.pr_url || '');
            if (event.execution_status) {
              setSandboxOutput({ status: event.execution_status, stdout: event.execution_stdout || '', stderr: event.execution_stderr || '', execution_time_ms: event.execution_time_ms || 0 });
            }
            addLog('✅ Multi-agent pipeline completed successfully!', 'success');
            addLog(`⏱️ Total pipeline time: ${(event.pipeline_time_ms / 1000).toFixed(1)}s`, 'info');
            if (event.pr_url) addLog(`🔗 GitHub PR created: ${event.pr_url}`, 'success');
            saveTasksHistory(prev => prev.map(t => t.id === threadId ? { ...t, status: 'Completed', finalScript: generatedCode, prUrl: event.pr_url || '' } : t));
          } else if (event.type === 'error') {
            setLoading(false);
            setStatus('failed');
            addLog(`❌ Pipeline error: ${event.message}`, 'error');
            saveTasksHistory(prev => prev.map(t => t.id === threadId ? { ...t, status: 'Failed' } : t));
          }
        }
      }
    } catch (error) {
      setLoading(false);
      setStatus('failed');
      addLog(`❌ Stream connection error: ${error.message}`, 'error');
      saveTasksHistory(prev => prev.map(t => t.id === threadId ? { ...t, status: 'Failed' } : t));
    }
  };


  const handleApprove = async (approved) => {
    setLoading(true);
    addLog(approved ? 'Approve & Continue submitted to backend...' : 'Execution rejected by user.', 'info');

    try {
      const response = await fetch(`${API_BASE}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thread_id: currentThreadId,
          approved: approved,
        }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch (e) {
        data = { status: 'failed', error: 'Invalid response from backend' };
      }
      setLoading(false);

      if (!response.ok || data.status === 'failed') {
        setStatus('failed');
        addLog(`❌ Approval Error: ${data.error || 'Approval failed'}`, 'error');
        return;
      }

      const generatedCode = data.final_script || finalScript;

      if (data.status === 'done') {
        setStatus('done');
        setFinalScript(generatedCode);
        setPrUrl(data.pr_url || prUrl);
        if (data.execution_status) {
          setSandboxOutput({
            status: data.execution_status,
            stdout: data.execution_stdout || '',
            stderr: data.execution_stderr || '',
            execution_time_ms: data.execution_time_ms || 0,
          });
        }
        addLog('✅ Pipeline execution resumed and completed.', 'success');
        if (data.pr_url) addLog(`🔗 GitHub PR created: ${data.pr_url}`, 'success');
        saveTasksHistory(prev => prev.map(t => t.id === currentThreadId ? { ...t, status: 'Completed', finalScript: generatedCode, prUrl: data.pr_url || '' } : t));
      } else {
        setStatus('idle');
      }
    } catch (error) {
      setLoading(false);
      addLog(`Approval backend error: ${error.message}`, 'error');
    }
  };

  const handleDeleteTask = (taskId) => {
    saveTasksHistory(prev => prev.filter(t => t.id !== taskId));
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all task execution history?')) {
      saveTasksHistory([]);
    }
  };

  const handleViewTaskDetails = (t) => {
    setSelectedTask(t);
    if (t.finalScript) setFinalScript(t.finalScript);
    setActiveTab('task_details');
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'new_task': return 'Create New Task';
      case 'history': return 'Task History';
      case 'repositories': return 'Repositories';
      case 'approvals': return 'Approvals';
      case 'settings': return 'Settings';
      case 'task_details': return 'Task Details';
      default: return 'Dashboard';
    }
  };

  const activeCodeContent = finalScript || (codes && Object.keys(codes).length > 0 ? Object.values(codes).join('\n\n') : '');

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        backendConnected={backendConnected}
        user={user}
        setUser={setUser}
      />

      <div className="main-wrapper">
        <Header title={getHeaderTitle()} user={user} />

        <main className="content-container">
          {activeTab === 'dashboard' && (
            <>
              {/* Create New Task Card */}
              <TaskCard
                task={taskInput}
                setTask={setTaskInput}
                repoUrl={repoUrl}
                setRepoUrl={setRepoUrl}
                branchName={branchName}
                setBranchName={setBranchName}
                onStartTask={handleStartTask}
                loading={loading}
              />

              {/* Generated Solution Code Output Card (Shows when code is generated!) */}
              {activeCodeContent && (
                <div className="card" style={{ border: '1px solid var(--color-success)', backgroundColor: '#0B0F19' }}>
                  <div className="card-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)' }}>
                      <Code size={18} />
                      <span>Generated Solution Code (`ai_generated_solution.py`)</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {prUrl && (
                        <a href={prUrl} target="_blank" rel="noreferrer" className="btn-outline" style={{ fontSize: '0.78rem', color: 'var(--color-primary)' }}>
                          <ExternalLink size={14} /> Open PR
                        </a>
                      )}
                      <button className="btn-indigo" onClick={handleCopyCode} style={{ fontSize: '0.78rem', padding: '6px 14px' }}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? 'Copied!' : 'Copy Code'}
                      </button>
                    </div>
                  </div>

                  <pre style={{
                    backgroundColor: '#000000',
                    color: '#A7F3D0',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.85rem',
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    overflowX: 'auto',
                    maxHeight: '380px',
                    lineHeight: 1.5,
                    border: '1px solid var(--border-color)',
                    margin: 0
                  }}>
                    <code>{activeCodeContent}</code>
                  </pre>
                </div>
              )}

              {/* Code Execution Sandbox Console */}
              {activeCodeContent && (
                <SandboxConsole code={activeCodeContent} initialOutput={sandboxOutput} />
              )}

              {/* Middle Row: Execution Pipeline + Live Logs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <ExecutionPipeline currentStatus={status} />
                <LiveLogs logs={logs} />
              </div>

              {/* Bottom Row: Task History Table + System Status Card */}
              <div style={{ display: 'flex', gap: '20px' }}>
                <TaskHistoryTable tasks={tasksHistory} onDeleteTask={handleDeleteTask} onClearHistory={handleClearHistory} />
                <SystemStatusCard backendConnected={backendConnected} />
              </div>
            </>
          )}

          {activeTab === 'new_task' && (
            <TaskCard
              task={taskInput}
              setTask={setTaskInput}
              repoUrl={repoUrl}
              setRepoUrl={setRepoUrl}
              branchName={branchName}
              setBranchName={setBranchName}
              onStartTask={handleStartTask}
              loading={loading}
            />
          )}

          {activeTab === 'history' && (
            <TaskHistoryTable tasks={tasksHistory} onDeleteTask={handleDeleteTask} onClearHistory={handleClearHistory} />
          )}

          {activeTab === 'repositories' && (
            <RepositoriesView user={user} />
          )}

          {activeTab === 'approvals' && (
            <div className="card">
              <div className="card-title">
                <span>Pending Human Approvals</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                Manage code execution interrupts and security permissions.
              </p>
              {status === 'needs_approval' ? (
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-app)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-warning)' }}>Approval Triggered for Thread: {currentThreadId}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{approvalReason}</div>
                  </div>
                  <button className="btn-indigo" onClick={() => handleApprove(true)}>
                    Review Approval
                  </button>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No pending security approvals at this moment.
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="card" style={{ maxWidth: '640px' }}>
              <div className="card-title">Multi-Agent System & LLM Configuration</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="form-group">
                  <label className="form-label">FastAPI Backend Endpoint</label>
                  <input type="text" className="form-input" defaultValue="http://localhost:7860" readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">LLM Engine & Rate Limit Rotation</label>
                  <input type="text" className="form-input" defaultValue="Groq API (Multi-Key Round-Robin + Model Fallback)" readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">Vector Storage (RAG & Sparse BM25)</label>
                  <input type="text" className="form-input" defaultValue="Qdrant Hybrid Vector Store (User-Scoped Isolation)" readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">Task Checkpointer & State DB</label>
                  <input type="text" className="form-input" defaultValue="PostgreSQL (LangGraph State Persistence)" readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">Active Agents</label>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-app)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    Planner • Coder • Reviewer • Debugger • Testing • Merger • Approval • GitHub PR
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'task_details' && (
            <TaskDetailsView
              task={selectedTask}
              onBack={() => setActiveTab('dashboard')}
              logs={logs}
              codes={codes}
              finalScript={finalScript}
              currentStatus={status}
            />
          )}
        </main>
      </div>

      {/* Approval Dialog Modal */}
      <ApprovalDialog
        isOpen={status === 'needs_approval'}
        detectedReason={approvalReason}
        onApprove={() => handleApprove(true)}
        onReject={() => handleApprove(false)}
        loading={loading}
      />
    </div>
  );
}
