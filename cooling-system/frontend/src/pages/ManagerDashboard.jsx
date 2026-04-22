import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { Briefcase, DollarSign } from 'lucide-react';

const ManagerDashboard = () => {
    const [technicians, setTechnicians] = useState([]);
    const { bookings } = useServices();
    const { invoices } = useBilling();

    useEffect(() => {
        const fetchTechnicians = async () => {
            try {
                const response = await api.get('/users');
                const techUsers = response.data
                    .filter(user => user.role === 'TECHNICIAN')
                    .map(user => {
                        // Calculate real jobs done by this technician from bookings data
                        const jobsDoneReal = bookings ? bookings.filter(b => b.technician?.id === user.id && b.status === 'COMPLETED').length : 0;
                        return {
                            id: user.id,
                            name: user.fullName || user.username,
                            jobsDone: jobsDoneReal,
                            rating: 'N/A', // Assuming no rating system yet
                            status: user.status || 'Active'
                        };
                    });
                setTechnicians(techUsers);
            } catch (error) {
                console.error('Error fetching technicians:', error);
            }
        };
        fetchTechnicians();
    }, [bookings]);

    // Calculate Dynamic KPIs based on REAL values
    const activeJobsCount = bookings ? bookings.filter(b => b.status === 'PENDING' || b.status === 'SCHEDULED' || b.status === 'IN_PROGRESS').length : 0;

    const totalRevenuePaid = invoices ? invoices
        .filter(inv => inv.status === 'PAID')
        .reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0) : 0;

    const totalRevenueOutstanding = invoices ? invoices
        .filter(inv => inv.status !== 'PAID' && inv.status !== 'CANCELLED')
        .reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0) : 0;

    // Use recent bookings as alerts/activity
    const recentAlerts = bookings ? [...bookings].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3) : [];

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>Manager Overview</h1>

            {/* KPI Cards */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
                <ColorfulCard title="Active Jobs" value={activeJobsCount} bgColor="#f39c12" icon={Briefcase} />
                <ColorfulCard title="Revenue (Paid)" value={`XAF ${totalRevenuePaid.toLocaleString()}`} bgColor="#2ecc71" icon={DollarSign} />
                <ColorfulCard title="Outstanding Revenue" value={`XAF ${totalRevenueOutstanding.toLocaleString()}`} bgColor="#e74c3c" icon={DollarSign} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Team Performance */}
                <div style={cardStyle}>
                    <h3 style={{ marginBottom: '1rem' }}>Team Performance</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '0.5rem' }}>Technician</th>
                                <th style={{ padding: '0.5rem' }}>Completed Jobs</th>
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

                {/* Recent Activity / Alerts */}
                <div style={cardStyle}>
                    <h3 style={{ marginBottom: '1rem' }}>Recent Service Activity</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {recentAlerts.length > 0 ? recentAlerts.map(alert => (
                            <div key={alert.id} style={alertItem(alert.status)}>
                                <span style={{ fontWeight: 'bold', color: alert.status === 'PENDING' ? '#f59e0b' : '#059669' }}>
                                    {alert.status}
                                </span>
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>{alert.serviceName || alert.description || `Service #${alert.id}`} - {alert.clientName || 'Unknown Client'}</p>
                            </div>
                        )) : (
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No recent activity to display.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const cardStyle = {
    backgroundColor: 'var(--color-surface)',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    border: '1px solid var(--color-border)'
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

const alertItem = (status) => ({
    padding: '0.8rem',
    backgroundColor: status === 'PENDING' ? '#fef3c7' : '#eff6ff',
    borderLeft: `4px solid ${status === 'PENDING' ? '#f59e0b' : '#10b981'}`,
    borderRadius: '4px'
});

const ColorfulCard = ({ title, value, bgColor, icon: Icon }) => (
    <div style={{
        flex: 1,
        backgroundColor: bgColor,
        padding: '1.5rem',
        borderRadius: '8px',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
    }}>
        <div>
            <div style={{ fontSize: '1rem', marginBottom: '0.25rem', fontWeight: '500' }}>{title}</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</div>
        </div>
        <div style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            <Icon size={24} color="white" />
        </div>
    </div>
);

export default ManagerDashboard;
