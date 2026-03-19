import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import Upload from './components/Upload';
import Download from './components/Download';
import AssignmentList from './components/AssignmentList';
import CreateAssignment from './components/CreateAssignment';
import QuizModule from './components/QuizModule';
import DiscussionForum from './components/DiscussionForum';
import PlagiarismChecker from './components/PlagiarismChecker';
import Dashboard from './components/Dashboard';
import PomodoroTimer from './components/PomodoroTimer';
import CommandPalette from './components/CommandPalette';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { id: 'file-sharing', icon: '📁', label: 'File Sharing' },
  { id: 'assignments', icon: '📝', label: 'Assignments' },
  { id: 'quizzes', icon: '📊', label: 'Quizzes' },
  { id: 'forum', icon: '💬', label: 'Discussion' },
  { id: 'plagiarism', icon: '🔍', label: 'Plagiarism' },
];

const MODULE_TITLES = {
  dashboard: 'Dashboard',
  'file-sharing': 'File Sharing',
  assignments: 'Assignments',
  quizzes: 'Quizzes',
  forum: 'Discussion Forum',
  plagiarism: 'Plagiarism Checker',
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('edushare-theme');
    return saved !== 'light'; // default dark
  });

  // Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('edushare-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');

    if (token && userData) {
      fetch('http://localhost:5000/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setUser(data.user);
            setAuthToken(token);
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
          }
        })
        .catch(() => {
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLoginSuccess = (userData, token) => {
    setUser(userData);
    setAuthToken(token);
    setIsAuthenticated(true);
  };

  const handleRegisterSuccess = (userData, token) => {
    setUser(userData);
    setAuthToken(token);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
    } catch (err) { /* ignore */ }
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    setUser(null);
    setAuthToken(null);
    setIsAuthenticated(false);
    setActiveModule('dashboard');
  };

  const handleNavClick = (id) => {
    setActiveModule(id);
    setMobileOpen(false);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">EduShare</div>
        <div className="spinner"></div>
        <p>Starting up...</p>
      </div>
    );
  }

  // Auth screens
  if (!isAuthenticated) {
    return showRegister ? (
      <Register
        onRegisterSuccess={handleRegisterSuccess}
        onSwitchToLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setShowRegister(true)}
      />
    );
  }

  const initials = user.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="app-layout">
      {/* Mobile sidebar overlay */}
      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* ===== SIDEBAR ===== */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <span className="sidebar-logo-text">EduShare</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeModule === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <span className="nav-icon">{sidebarCollapsed ? '▶' : '◀'}</span>
            <span className="nav-label">Collapse</span>
          </button>
        </div>
      </aside>

      {/* ===== HEADER ===== */}
      <header className={`app-header ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="header-left">
          <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
            ☰
          </button>
          <span className="page-title">{MODULE_TITLES[activeModule]}</span>
        </div>

        <div className="header-right">
          <button
            className="theme-toggle"
            onClick={() => setCmdOpen(true)}
            title="Command palette (Ctrl+K)"
            style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em', width: 'auto', padding: '0 12px' }}
          >
            ⌘K
          </button>

          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>

          <div className="user-badge">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user.name}</span>
            <span className="role-tag">{user.role === 'teacher' ? 'Teacher' : 'Student'}</span>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className={`content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="module-content" key={activeModule}>

          {activeModule === 'dashboard' && (
            <Dashboard user={user} onNavigate={setActiveModule} />
          )}

          {activeModule === 'file-sharing' && (
            <div className="tab-container">
              <Upload />
              <Download />
            </div>
          )}

          {activeModule === 'assignments' && (
            user.role === 'teacher' ? (
              <CreateAssignment teacherId={user.id} teacherName={user.name} />
            ) : (
              <AssignmentList userRole={user.role} userId={user.id} userName={user.name} />
            )
          )}

          {activeModule === 'quizzes' && (
            <QuizModule userRole={user.role} userId={user.id} userName={user.name} />
          )}

          {activeModule === 'forum' && (
            <DiscussionForum userId={user.id} userName={user.name} />
          )}

          {activeModule === 'plagiarism' && (
            <PlagiarismChecker />
          )}
        </div>
      </main>

      <footer className={`app-footer ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        EduShare Platform © 2024 · Share. Learn. Collaborate. Excel.
      </footer>

      {/* Global floating widgets */}
      <PomodoroTimer />
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigate={(mod) => { setActiveModule(mod); setCmdOpen(false); }}
        onTheme={(t) => setDarkMode(t === 'dark')}
        onLogout={handleLogout}
      />
    </div>
  );
}

export default App;