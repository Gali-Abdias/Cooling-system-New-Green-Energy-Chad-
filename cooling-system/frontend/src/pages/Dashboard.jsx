import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Dashboard = () => {
    const [stats, setStats] = useState({ clients: 0, staff: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/users');
                const users = response.data;
                const clients = users.filter(u => u.role === 'CLIENT').length;
                const staff = users.filter(u => u.role !== 'CLIENT').length;
                setStats({ clients, staff });
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            }
        };
        fetchStats();
    }, []);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* New KPI Section */}
            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <KpiCard title="Total Clients" value={stats.clients} color="#3b82f6" />
                <KpiCard title="Internal Staff" value={stats.staff} color="#10b981" />
                <KpiCard title="System Health" value="98%" color="#8b5cf6" />
            </div>

            <div className="grid grid-cols-3">
                <div className="card">
                    <h3>Active Jobs</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>12</p>
                    <small className="text-muted">+2 from yesterday</small>
                </div>
                <div className="card">
                    <h3>Pending Interventions</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)' }}>5</p>
                </div>
                <div className="card">
                    <h3>Revenue (Month)</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>$45,200</p>
                </div>

                <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h3>Recent Activity</h3>
                    <p>Simple placeholder for activity chart or list.</p>
                </div>
                <div className="card">
                    <h3>Technician Status</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        <li style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span>John Doe</span>
                            <span style={{ color: 'var(--success)' }}>Busy</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Jane Smith</span>
                            <span style={{ color: 'var(--text-scnd)' }}>Available</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

const KpiCard = ({ title, value, color }) => (
    <div style={{ flex: 1, backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', borderTop: `4px solid ${color}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{title}</div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b' }}>{value}</div>
    </div>
);

export default Dashboard;
