import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { Users, Briefcase, DollarSign, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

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
    
    // --- REAL FINANCE DATA ---
    const collectedRevenue = invoices ? invoices.filter(i => i.status === 'PAID').reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0) : 0;
    const outstandingRevenue = invoices ? invoices.filter(i => i.status !== 'PAID' && i.status !== 'CANCELLED').reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0) : 0;
    const cancelledRevenue = invoices ? invoices.filter(i => i.status === 'CANCELLED').reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0) : 0;
    
    const totalExpectedRevenue = collectedRevenue + outstandingRevenue;

    // Recent activity - last 4 bookings
    const recentActivity = bookings ? [...bookings].reverse().slice(0, 4) : [];

    const revenueData = [
        { name: 'Collected (Paid)', value: collectedRevenue, fill: '#10b981' },      // Green
        { name: 'Outstanding (Issued)', value: outstandingRevenue, fill: '#f59e0b' }, // Amber
        { name: 'Lost (Cancelled)', value: cancelledRevenue, fill: '#ef4444' },       // Red
    ].filter(item => item.value > 0); // Hide empty slices from the pie chart

    const formatCurrency = (val) => val < 0 ? `-$${Math.abs(val).toLocaleString()}` : `$${val.toLocaleString()}`;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* KPI Section with Colored Cards */}
            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <ColorfulCard title="Total Clients" value={stats.clients} bgColor="#1abc9c" icon={Users} />
                <ColorfulCard title="Internal Staff" value={stats.staff} bgColor="#3b82f6" icon={Briefcase} />
            </div>

            <div className="grid grid-cols-3">
                <ColorfulCard title="Active Jobs" value={activeJobs} bgColor="#f39c12" icon={Briefcase} />
                <ColorfulCard title="Pending Interventions" value={pendingJobs} bgColor="#e74c3c" icon={Clock} />
                <ColorfulCard title="Collected Revenue" value={`$${collectedRevenue.toLocaleString()}`} bgColor="#2ecc71" icon={DollarSign} />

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

            {/* Financial Overview & Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '0.5rem' }}>

                {/* Real Financial Overview */}
                <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem', fontWeight: 600 }}>Real Financial Overview</h3>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Live data from API</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Total Expected Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></div>
                                <span style={{ fontWeight: '500', color: '#1e293b' }}>Total Expected Revenue</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#1d4ed8', fontSize: '1.1rem' }}>{formatCurrency(totalExpectedRevenue)}</span>
                        </div>

                        {/* Collected Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: '#f0fdf4', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                                <span style={{ fontWeight: '500', color: '#1e293b' }}>Collected Revenue</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#15803d', fontSize: '1.1rem' }}>{formatCurrency(collectedRevenue)}</span>
                        </div>

                        {/* Outstanding Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: '#fffbeb', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
                                <span style={{ fontWeight: '500', color: '#1e293b' }}>Outstanding Balance</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#b45309', fontSize: '1.2rem' }}>{formatCurrency(outstandingRevenue)}</span>
                        </div>
                    </div>
                </div>

                {/* Revenue Breakdown Pie Chart */}
                <div className="card" style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#1e293b', fontSize: '1.1rem', fontWeight: 600 }}>Revenue Breakdown</h3>
                    <div style={{ width: '100%', height: 250, display: 'flex', justifyContent: 'center' }}>
                        {revenueData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={revenueData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={0}
                                        outerRadius={100}
                                        paddingAngle={2}
                                        dataKey="value"
                                        stroke="white"
                                        strokeWidth={2}
                                    >
                                        {revenueData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        formatter={(value, name) => [`${formatCurrency(value)}`, name]}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                                No financial data available yet.
                            </div>
                        )}
                    </div>

                    {/* Pie Chart Legend */}
                    {revenueData.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                            {revenueData.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.fill, marginTop: '0.35rem' }}></div>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '500' }}>{item.name}</span>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                            {Math.round((item.value / (totalExpectedRevenue + cancelledRevenue)) * 100)}% • {formatCurrency(item.value)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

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
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{value}</div>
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

export default Dashboard;
