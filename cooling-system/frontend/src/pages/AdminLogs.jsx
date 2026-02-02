import React, { useState } from 'react';

const AdminLogs = () => {
    // Mock Data for System Logs
    const [logs] = useState([
        { id: 101, type: 'INFO', action: 'User Login', user: 'admin', ip: '192.168.1.5', details: 'Successful login', timestamp: '2025-10-26 08:30:15' },
        { id: 102, type: 'WARNING', action: 'Failed Login', user: 'unknown', ip: '45.32.11.8', details: 'Invalid password attempt', timestamp: '2025-10-26 09:12:44' },
        { id: 103, type: 'SUCCESS', action: 'Contract Created', user: 'manager_steve', ip: '192.168.1.20', details: 'Created Silver Plan for Client #44', timestamp: '2025-10-26 10:45:00' },
        { id: 104, type: 'ERROR', action: 'Database Backup', user: 'SYSTEM', ip: 'localhost', details: 'Backup connection timeout', timestamp: '2025-10-26 12:00:00' },
        { id: 105, type: 'INFO', action: 'User Logout', user: 'admin', ip: '192.168.1.5', details: 'Manual logout', timestamp: '2025-10-26 12:15:22' },
        { id: 106, type: 'SUCCESS', action: 'Settings Updated', user: 'admin', ip: '192.168.1.5', details: 'Changed System Name', timestamp: '2025-10-26 14:20:10' },
    ]);

    const getBadgeStyle = (type) => {
        switch (type) {
            case 'INFO': return { backgroundColor: '#e0f2fe', color: '#0284c7' };
            case 'SUCCESS': return { backgroundColor: '#dcfce7', color: '#16a34a' };
            case 'WARNING': return { backgroundColor: '#fef3c7', color: '#d97706' };
            case 'ERROR': return { backgroundColor: '#fee2e2', color: '#dc2626' };
            default: return { backgroundColor: '#f1f5f9', color: '#64748b' };
        }
    };

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', borderLeft: '4px solid #64748b', paddingLeft: '1rem' }}>System Audit Logs</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" style={{ backgroundColor: 'white', border: '1px solid #e2e8f0' }}>Export CSV</button>
                    <button className="btn" style={{ backgroundColor: 'white', border: '1px solid #e2e8f0' }}>Clear Logs</button>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                    <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '600' }}>Timestamp</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '600' }}>Level</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '600' }}>Action</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '600' }}>User</th>
                            <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '600' }}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#64748b' }}>{log.timestamp}</td>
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
                                <td style={{ padding: '1rem', color: '#334155' }}>
                                    {log.user}
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8' }}>IP: {log.ip}</span>
                                </td>
                                <td style={{ padding: '1rem', color: '#64748b' }}>{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminLogs;
