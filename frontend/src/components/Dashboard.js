import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const MODULES = [
    {
        id: 'file-sharing',
        icon: '📁',
        title: 'File Sharing',
        desc: 'Upload and share files with your peers using unique codes.',
        color: '#7c5af0',
        gradient: 'linear-gradient(135deg, #7c5af0, #a78bfa)',
    },
    {
        id: 'assignments',
        icon: '📝',
        title: 'Assignments',
        desc: 'Submit, review and grade assignments with ease.',
        color: '#06b6d4',
        gradient: 'linear-gradient(135deg, #0891b2, #67e8f9)',
    },
    {
        id: 'quizzes',
        icon: '📊',
        title: 'Quizzes',
        desc: 'Take interactive quizzes and track your scores.',
        color: '#10b981',
        gradient: 'linear-gradient(135deg, #059669, #6ee7b7)',
    },
    {
        id: 'forum',
        icon: '💬',
        title: 'Discussion Forum',
        desc: 'Collaborate and discuss topics with classmates.',
        color: '#f59e0b',
        gradient: 'linear-gradient(135deg, #d97706, #fde68a)',
    },
    {
        id: 'plagiarism',
        icon: '🔍',
        title: 'Plagiarism Checker',
        desc: 'Verify the originality of your submitted work.',
        color: '#ef4444',
        gradient: 'linear-gradient(135deg, #dc2626, #fca5a5)',
    },
];

const STATS = [
    { label: 'Files Shared', icon: '📂', value: 24, suffix: '' },
    { label: 'Assignments Done', icon: '✅', value: 8, suffix: '' },
    { label: 'Quiz Score Avg', icon: '🏆', value: 87, suffix: '%' },
    { label: 'Forum Posts', icon: '💬', value: 15, suffix: '' },
];

function AnimatedCounter({ target, suffix }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        const duration = 1200;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [target]);

    return <span>{count}{suffix}</span>;
}

function Dashboard({ user, onNavigate }) {
    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <div className="dashboard">
            {/* Welcome Banner */}
            <div className="dashboard-welcome">
                <div className="welcome-text">
                    <p className="greeting-label">{greeting()},</p>
                    <h1 className="greeting-name">{user.name} 👋</h1>
                    <p className="greeting-sub">
                        {user.role === 'teacher'
                            ? 'Manage your classes, assignments and quizzes from here.'
                            : 'Continue your learning journey. You\'re doing great!'}
                    </p>
                </div>
                <div className="welcome-badge">
                    <div className="role-avatar">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div className="role-info">
                        <span className="role-name">{user.name}</span>
                        <span className="role-tag-dash">{user.role === 'teacher' ? '👨‍🏫 Teacher' : '👨‍🎓 Student'}</span>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="dashboard-stats">
                {STATS.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon">{stat.icon}</div>
                        <div className="stat-value">
                            <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                        </div>
                        <div className="stat-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Module Quick-Access Grid */}
            <div className="dashboard-section-header">
                <h2>Quick Access</h2>
                <p>Jump straight to any module</p>
            </div>

            <div className="modules-grid">
                {MODULES.map(mod => (
                    <button
                        key={mod.id}
                        className="module-tile"
                        onClick={() => onNavigate(mod.id)}
                        style={{ '--mod-color': mod.color, '--mod-gradient': mod.gradient }}
                    >
                        <div className="module-tile-icon" style={{ background: mod.gradient }}>
                            {mod.icon}
                        </div>
                        <div className="module-tile-content">
                            <h3 className="module-tile-title">{mod.title}</h3>
                            <p className="module-tile-desc">{mod.desc}</p>
                        </div>
                        <span className="module-tile-arrow">→</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;
