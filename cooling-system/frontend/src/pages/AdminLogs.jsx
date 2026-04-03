import React, { useState } from 'react';

const AdminLogs = () => {
    // Initial Mock Data
    const initialLogs = [
        { id: 101, type: 'INFO', action: 'User Login', user: 'admin', ip: '192.168.1.5', details: 'Successful login', timestamp: '2025-10-26 08:30:15' },
        { id: 102, type: 'WARNING', action: 'Failed Login', user: 'unknown', ip: '45.32.11.8', details: 'Invalid password attempt', timestamp: '2025-10-26 09:12:44' },
        { id: 103, type: 'SUCCESS', action: 'Contract Created', user: 'manager_steve', ip: '192.168.1.20', details: 'Created Silver Plan for Client #44', timestamp: '2025-10-26 10:45:00' },
        { id: 104, type: 'ERROR', action: 'Database Backup', user: 'SYSTEM', ip: 'localhost', details: 'Backup connection timeout', timestamp: '2025-10-26 12:00:00' },
        { id: 105, type: 'INFO', action: 'User Logout', user: 'admin', ip: '192.168.1.5', details: 'Manual logout', timestamp: '2025-10-26 12:15:22' },
        { id: 106, type: 'SUCCESS', action: 'Settings Updated', user: 'admin', ip: '192.168.1.5', details: 'Changed System Name', timestamp: '2025-10-26 14:20:10' },
    ];

    // State initialized from localStorage or default mock data
    const [logs, setLogs] = useState(() => {
        const savedLogs = localStorage.getItem('adminLogs');
        return savedLogs ? JSON.parse(savedLogs) : initialLogs;
    });

    const handleExportCSV = () => {
        if (logs.length === 0) {
            alert('No logs to export.');
            return;
        }

        const headers = ['ID,Type,Action,User,IP,Details,Timestamp'];
        const rows = logs.map(log =>
            `${log.id},${log.type},${log.action},${log.user},${log.ip},"${log.details}",${log.timestamp}`
        );
        const csvContent = [headers, ...rows].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `system_logs_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleClearLogs = () => {
        if (window.confirm('Are you sure you want to clear all system logs? This action cannot be undone.')) {
            setLogs([]);
            localStorage.setItem('adminLogs', JSON.stringify([]));
        }
    };

    const getBadgeStyle = (type) => {
        switch (type) {
            case 'INFO': return { backgroundColor: '#e0f2fe', color: '#0284c7' };
            case 'SUCCESS': return { backgroundColor: '#dcfce7', color: '#16a34a' };
            case 'WARNING': return { backgroundColor: '#fef3c7', color: '#d97706' };
            case 'ERROR': return { backgroundColor: '#fee2e2', color: '#dc2626' };
            default: return { backgroundColor: 'var(--color-border)', color: 'var(--color-text-muted)' };
        }
    };

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', borderLeft: '4px solid var(--color-text-muted)', paddingLeft: '1rem' }}>System Audit Logs</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn"
                        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', cursor: 'pointer', padding: '0.5rem 1rem', borderRadius: '6px' }}
                        onClick={handleExportCSV}
                    >
                        Export CSV
                    </button>
                    <button
                        className="btn"
                        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: '#dc2626', cursor: 'pointer', padding: '0.5rem 1rem', borderRadius: '6px' }}
                        onClick={handleClearLogs}
                    >
                        Clear Logs
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)', borderBottom: '1px solid var(--color-border)' }}>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Timestamp</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Level</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Action</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>User</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.length > 0 ? (
                            logs.map(log => (
                                <tr key={log.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '1rem', fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{log.timestamp}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            ...getBadgeStyle(log.type),
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '9999px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600'
                                        }}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: '500' }}>{log.action}</td>
                                    <td style={{ padding: '1rem', color: 'var(--color-text-main)' }}>
                                        {log.user}
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>IP: {log.ip}</span>
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{log.details}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No logs available.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminLogs;
