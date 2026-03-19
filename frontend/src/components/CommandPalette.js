import React, { useState, useEffect, useRef } from 'react';
import './CommandPalette.css';

const COMMANDS = [
    { id: 'dashboard', icon: '🏠', label: 'Go to Dashboard', category: 'Navigate', module: 'dashboard' },
    { id: 'files', icon: '📁', label: 'Go to File Sharing', category: 'Navigate', module: 'file-sharing' },
    { id: 'assignments', icon: '📝', label: 'Go to Assignments', category: 'Navigate', module: 'assignments' },
    { id: 'quizzes', icon: '📊', label: 'Go to Quizzes', category: 'Navigate', module: 'quizzes' },
    { id: 'forum', icon: '💬', label: 'Go to Discussion Forum', category: 'Navigate', module: 'forum' },
    { id: 'plagiarism', icon: '🔍', label: 'Go to Plagiarism Checker', category: 'Navigate', module: 'plagiarism' },
    { id: 'dark', icon: '🌙', label: 'Switch to Dark Mode', category: 'Theme', action: 'dark' },
    { id: 'light', icon: '☀️', label: 'Switch to Light Mode', category: 'Theme', action: 'light' },
    { id: 'logout', icon: '🚪', label: 'Sign Out', category: 'Account', action: 'logout' },
];

function CommandPalette({ open, onClose, onNavigate, onTheme, onLogout }) {
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    const filtered = COMMANDS.filter(cmd =>
        cmd.label.toLowerCase().includes(query.toLowerCase()) ||
        cmd.category.toLowerCase().includes(query.toLowerCase())
    );

    useEffect(() => {
        if (open) {
            setQuery('');
            setSelected(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [open]);

    useEffect(() => {
        setSelected(0);
    }, [query]);

    const execute = (cmd) => {
        if (cmd.module) { onNavigate(cmd.module); }
        if (cmd.action === 'dark') { onTheme('dark'); }
        if (cmd.action === 'light') { onTheme('light'); }
        if (cmd.action === 'logout') { onLogout(); }
        onClose();
    };

    const handleKey = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
        if (e.key === 'Enter') { e.preventDefault(); if (filtered[selected]) execute(filtered[selected]); }
        if (e.key === 'Escape') { onClose(); }
    };

    useEffect(() => {
        // scroll selected item into view
        const el = listRef.current?.children[selected];
        el?.scrollIntoView({ block: 'nearest' });
    }, [selected]);

    if (!open) return null;

    const grouped = filtered.reduce((acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = [];
        acc[cmd.category].push(cmd);
        return acc;
    }, {});

    return (
        <div className="cp-overlay" onClick={onClose}>
            <div className="cp-modal" onClick={e => e.stopPropagation()}>
                <div className="cp-input-row">
                    <span className="cp-search-icon">⌕</span>
                    <input
                        ref={inputRef}
                        className="cp-input"
                        placeholder="Search commands…"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onKeyDown={handleKey}
                        spellCheck={false}
                    />
                    <span className="cp-esc-badge">ESC</span>
                </div>

                <div className="cp-list" ref={listRef}>
                    {filtered.length === 0 ? (
                        <div className="cp-empty">No commands found</div>
                    ) : (
                        Object.entries(grouped).map(([cat, cmds]) => (
                            <div key={cat} className="cp-group">
                                <div className="cp-group-label">{cat}</div>
                                {cmds.map(cmd => {
                                    const idx = filtered.indexOf(cmd);
                                    return (
                                        <button
                                            key={cmd.id}
                                            className={`cp-item ${selected === idx ? 'selected' : ''}`}
                                            onClick={() => execute(cmd)}
                                            onMouseEnter={() => setSelected(idx)}
                                        >
                                            <span className="cp-item-icon">{cmd.icon}</span>
                                            <span className="cp-item-label">{cmd.label}</span>
                                            {selected === idx && <span className="cp-item-enter">↵</span>}
                                        </button>
                                    );
                                })}
                            </div>
                        ))
                    )}
                </div>

                <div className="cp-footer">
                    <span>↑↓ navigate</span>
                    <span>↵ select</span>
                    <span>ESC close</span>
                </div>
            </div>
        </div>
    );
}

export default CommandPalette;
