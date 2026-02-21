import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';

const Dashboard = () => {
    const [stats, setStats] = useState({ clients: 0, staff: 0 });
    const [technicians, setTechnicians] = useState([]);
    const { bookings } = useServices();
    const { invoices } = useBilling();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/users');
                const users = response.data;
                const clients = users.filter(u => u.role === 'CLIENT').length;
                const staff = users.filter(u => u.role !== 'CLIENT').length;
                setStats({ clients, staff });

                const techResponse = await api.get('/technicians');
                if (techResponse.data) {
                    setTechnicians(techResponse.data);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };
        fetchData();
    }, []);

    // Calculations
    const activeJobs = bookings ? bookings.filter(b => b.status === 'IN_PROGRESS' || b.status === 'ACCEPTED').length : 0;
    const pendingJobs = bookings ? bookings.filter(b => b.status === 'PENDING').length : 0;
    const revenue = invoices ? invoices.filter(i => i.status === 'PAID').reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0) : 0;

    // Recent activity - last 4 bookings
    const recentActivity = bookings ? [...bookings].reverse().slice(0, 4) : [];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* New KPI Section */}
            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <KpiCard title="Total Clients" value={stats.clients} color="#3b82f6" />
                <KpiCard title="Internal Staff" value={stats.staff} color="#10b981" />
            </div>

            <div className="grid grid-cols-3">
                <div className="card">
                    <h3>Active Jobs</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{activeJobs}</p>
                </div>
                <div className="card">
                    <h3>Pending Interventions</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)' }}>{pendingJobs}</p>
                </div>
                <div className="card">
                    <h3>Revenue (Paid)</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>${revenue.toLocaleString()}</p>
                </div>

                <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h3>Recent Activity</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {recentActivity.length === 0 && <p style={{ color: 'var(--text-scnd)' }}>No recent activity.</p>}
                        {recentActivity.map((booking, idx) => (
                            <li key={idx} style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontWeight: '500', color: '#1e293b' }}>{booking.serviceName}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Client: {booking.clientName}</div>
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: booking.status === 'PENDING' ? 'var(--warning)' : '#10b981' }}>{booking.status}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="card">
                    <h3>Technician Status</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {technicians.length === 0 && <p style={{ color: 'var(--text-scnd)' }}>No technicians active.</p>}
                        {technicians.map((tech) => (
                            <li key={tech.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                <div>
                                    <div style={{ fontWeight: '500' }}>{tech.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{tech.specialization || 'General Technician'}</div>
                                </div>
                                <span style={{ color: tech.status === 'AVAILABLE' ? 'var(--success)' : 'var(--warning)', fontWeight: '600', fontSize: '0.85rem' }}>
                                    {tech.status || 'AVAILABLE'}
                                </span>
                            </li>
                        ))}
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
