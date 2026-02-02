import React, { useState, useEffect } from 'react';
import api from '../services/api';

const ManagerDashboard = () => {
    const [technicians, setTechnicians] = useState([]);

    useEffect(() => {
        const fetchTechnicians = async () => {
            try {
                const response = await api.get('/users');
                const techUsers = response.data
                    .filter(user => user.role === 'TECHNICIAN')
                    .map(user => ({
                        id: user.id,
                        name: user.fullName || user.username,
                        jobsDone: Math.floor(Math.random() * 50) + 10, // Mock data
                        rating: (Math.random() * (5.0 - 4.0) + 4.0).toFixed(1), // Mock data
                        status: user.status || 'Active'
                    }));
                setTechnicians(techUsers);
            } catch (error) {
                console.error('Error fetching technicians:', error);
            }
        };
        fetchTechnicians();
    }, []);

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>Manager Overview</h1>

            {/* KPI Cards */}
            <div className="grid grid-cols-3" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={cardStyle}>
                    <h3>Active Jobs</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>24</p>
                    <small className="text-muted">+4 today</small>
                </div>
                <div style={cardStyle}>
                    <h3>Revenue (Month)</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--success)' }}>$45,200</p>
                    <small className="text-muted">↑ 12% vs last month</small>
                </div>
                <div style={cardStyle}>
                    <h3>Customer Satisfaction</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--warning)' }}>4.8/5</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Team Performance */}
                <div style={cardStyle}>
                    <h3 style={{ marginBottom: '1rem' }}>Team Performance</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '0.5rem' }}>Technician</th>
                                <th style={{ padding: '0.5rem' }}>Jobs Done</th>
                                <th style={{ padding: '0.5rem' }}>Avg Rating</th>
                                <th style={{ padding: '0.5rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {technicians.length > 0 ? (
                                technicians.map(tech => (
                                    <tr key={tech.id}>
                                        <td style={{ padding: '0.8rem 0.5rem' }}>{tech.name}</td>
                                        <td>{tech.jobsDone}</td>
                                        <td>{tech.rating}</td>
                                        <td>
                                            <span style={tech.status === 'Active' ? badgeSuccess : badgeWarning}>
                                                {tech.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
                                        No technicians found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Critical Alerts */}
                <div style={cardStyle}>
                    <h3 style={{ marginBottom: '1rem' }}>Critical Alerts</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={alertItem}>
                            <span style={{ fontWeight: 'bold', color: '#dc2626' }}>Urgent</span>
                            <p style={{ margin: 0, fontSize: '0.9rem' }}>Stock low: Compressor Unit X-200</p>
                        </div>
                        <div style={alertItem}>
                            <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>Warning</span>
                            <p style={{ margin: 0, fontSize: '0.9rem' }}>Contract expiring: Acme Corp (5 days)</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const cardStyle = {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    border: '1px solid #e2e8f0'
};

const badgeSuccess = {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    padding: '0.2rem 0.6rem',
    borderRadius: '9999px',
    fontSize: '0.8rem'
};

const badgeWarning = {
    backgroundColor: '#fef3c7',
    color: '#b45309',
    padding: '0.2rem 0.6rem',
    borderRadius: '9999px',
    fontSize: '0.8rem'
};

const alertItem = {
    padding: '0.8rem',
    backgroundColor: '#fef2f2',
    borderLeft: '4px solid #dc2626',
    borderRadius: '4px'
};

export default ManagerDashboard;
