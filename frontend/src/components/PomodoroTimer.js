import React, { useState, useEffect, useRef, useCallback } from 'react';
import './PomodoroTimer.css';

const MODES = [
    { id: 'focus', label: 'Focus', duration: 25 * 60, color: '#7c5af0' },
    { id: 'short', label: 'Short Break', duration: 5 * 60, color: '#10b981' },
    { id: 'long', label: 'Long Break', duration: 15 * 60, color: '#06b6d4' },
];

const STORAGE_KEY = 'pomo-active-mode';

function PomodoroTimer() {
    const [open, setOpen] = useState(false);
    const [modeIdx, setModeIdx] = useState(0);
    const [seconds, setSeconds] = useState(MODES[0].duration);
    const [running, setRunning] = useState(false);
    const [sessions, setSessions] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const intervalRef = useRef(null);
    const mode = MODES[modeIdx];

    // On mount: if sessionStorage has an active mode, reset timer for that mode
    useEffect(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
            const savedIdx = parseInt(saved, 10);
            if (!isNaN(savedIdx) && savedIdx >= 0 && savedIdx < MODES.length) {
                setModeIdx(savedIdx);
                setSeconds(MODES[savedIdx].duration);
                setOpen(true); // re-open the panel after refresh
            }
        }
        sessionStorage.removeItem(STORAGE_KEY);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Track fullscreen changes from outside (e.g. user pressed Esc)
    useEffect(() => {
        const onFsChange = () => {
            if (!document.fullscreenElement) {
                setIsFullscreen(false);
            }
        };
        document.addEventListener('fullscreenchange', onFsChange);
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

    const enterFullscreen = useCallback(() => {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().then(() => {
                setIsFullscreen(true);
            }).catch(() => {});
        }
    }, []);

    const exitFullscreen = useCallback(() => {
        if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().then(() => {
                setIsFullscreen(false);
            }).catch(() => {});
        }
    }, []);

    const reset = useCallback((idx) => {
        clearInterval(intervalRef.current);
        setRunning(false);
        sessionStorage.removeItem(STORAGE_KEY);
        exitFullscreen();
        const m = MODES[idx ?? modeIdx];
        setSeconds(m.duration);
    }, [modeIdx, exitFullscreen]);

    const switchMode = (idx) => {
        setModeIdx(idx);
        clearInterval(intervalRef.current);
        setRunning(false);
        setSeconds(MODES[idx].duration);
        sessionStorage.removeItem(STORAGE_KEY);
        exitFullscreen();
    };

    const handlePlayPause = () => {
        if (!running) {
            // Starting: save mode to sessionStorage, enter fullscreen on Focus mode
            sessionStorage.setItem(STORAGE_KEY, modeIdx);
            if (modeIdx === 0) { // Focus mode
                enterFullscreen();
            }
            setRunning(true);
        } else {
            // Pausing
            sessionStorage.removeItem(STORAGE_KEY);
            exitFullscreen();
            setRunning(false);
        }
    };

    useEffect(() => {
        if (running) {
            intervalRef.current = setInterval(() => {
                setSeconds(s => {
                    if (s <= 1) {
                        clearInterval(intervalRef.current);
                        setRunning(false);
                        setSessions(prev => prev + 1);
                        sessionStorage.removeItem(STORAGE_KEY);
                        exitFullscreen();
                        if (Notification.permission === 'granted') {
                            new Notification('⏰ EduShare Timer', {
                                body: mode.label + ' session complete!',
                            });
                        }
                        return 0;
                    }
                    return s - 1;
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [running, mode.label, exitFullscreen]);

    const handleClose = () => {
        setOpen(false);
        if (running) {
            setRunning(false);
            sessionStorage.removeItem(STORAGE_KEY);
            exitFullscreen();
        }
    };

    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    const total = mode.duration;
    const progress = ((total - seconds) / total) * 100;

    // SVG circle ring
    const r = 70;
    const circ = 2 * Math.PI * r;
    const offset = circ - (progress / 100) * circ;

    const requestNotif = () => {
        if (Notification.permission === 'default') Notification.requestPermission();
    };

    return (
        <>
            {/* Floating trigger button */}
            <button
                className={`pomodoro-fab ${running ? 'running' : ''}`}
                onClick={() => { setOpen(o => !o); requestNotif(); }}
                title="Study Timer (Pomodoro)"
            >
                <span className="pomodoro-fab-icon">⏱️</span>
                {running && <span className="pomodoro-fab-time">{minutes}:{secs}</span>}
            </button>

            {/* Panel */}
            {open && (
                <div className={`pomodoro-panel ${isFullscreen ? 'pomodoro-panel-fullscreen' : ''}`}>
                    <div className="pomodoro-header">
                        <span className="pomodoro-title">Study Timer</span>
                        <div className="pomodoro-sessions">🔥 {sessions} sessions</div>
                        {isFullscreen && (
                            <span className="pomodoro-fs-hint" title="Press Esc to exit fullscreen">⛶ Fullscreen</span>
                        )}
                        <button className="pomodoro-close" onClick={handleClose}>✕</button>
                    </div>

                    {/* Mode tabs */}
                    <div className="pomodoro-modes">
                        {MODES.map((m, i) => (
                            <button
                                key={m.id}
                                className={`pomodoro-mode-btn ${modeIdx === i ? 'active' : ''}`}
                                onClick={() => switchMode(i)}
                                style={modeIdx === i ? { '--mode-color': m.color } : {}}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>

                    {/* Ring timer */}
                    <div className="pomodoro-ring-wrapper">
                        <svg width="180" height="180" className="pomodoro-ring">
                            <defs>
                                <filter id="ring-glow">
                                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                                    <feMerge>
                                        <feMergeNode in="coloredBlur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>
                            <circle cx="90" cy="90" r={r} className="pomodoro-ring-bg" />
                            <circle
                                cx="90" cy="90" r={r}
                                className="pomodoro-ring-fill"
                                strokeDasharray={circ}
                                strokeDashoffset={offset}
                                style={{ stroke: mode.color }}
                                filter="url(#ring-glow)"
                            />
                        </svg>
                        <div className="pomodoro-time-display">
                            <span className="pomodoro-digits">{minutes}:{secs}</span>
                            <span className="pomodoro-mode-label">{mode.label}</span>
                            {running && <span className="pomodoro-live-dot" />}
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="pomodoro-controls">
                        <button
                            className="pomodoro-btn-reset"
                            onClick={() => reset()}
                            title="Reset timer"
                        >↺</button>
                        <button
                            className={`pomodoro-btn-play ${running ? 'playing' : ''}`}
                            onClick={handlePlayPause}
                            style={{ '--play-color': mode.color }}
                        >
                            {running ? '⏸' : '▶'}
                        </button>
                    </div>

                    {modeIdx === 0 && !running && (
                        <p className="pomodoro-tip">▶ Focus mode enters fullscreen</p>
                    )}
                </div>
            )}
        </>
    );
}

export default PomodoroTimer;
