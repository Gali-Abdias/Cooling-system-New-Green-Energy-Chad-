import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { useLanguage } from '../context/LanguageContext';
import { Users, Briefcase, DollarSign, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState({ clients: 0, staff: 0 });
    const [technicians, setTechnicians] = useState([]);
    const { bookings } = useServices();
    const { invoices } = useBilling();
    const { t } = useLanguage();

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
        { name: t('dashboard.collected_revenue'), value: collectedRevenue, fill: '#10b981' },
        { name: t('dashboard.outstanding_balance'), value: outstandingRevenue, fill: '#f59e0b' },
        { name: 'Lost (Cancelled)', value: cancelledRevenue, fill: '#ef4444' },
    ].filter(item => item.value > 0);

    const formatCurrency = (val) => val < 0 ? `-XAF ${Math.abs(val).toLocaleString()}` : `XAF ${val.toLocaleString()}`;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* KPI Section with Colored Cards */}
            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <ColorfulCard title={t('dashboard.total_clients')} value={stats.clients} bgColor="#1abc9c" icon={Users} />
                <ColorfulCard title={t('dashboard.internal_staff')} value={stats.staff} bgColor="#3b82f6" icon={Briefcase} />
            </div>

            <div className="grid grid-cols-3">
                <ColorfulCard title={t('dashboard.active_jobs')} value={activeJobs} bgColor="#f39c12" icon={Briefcase} />
                <ColorfulCard title={t('dashboard.pending_interventions')} value={pendingJobs} bgColor="#e74c3c" icon={Clock} />
                <ColorfulCard title={t('dashboard.collected_revenue')} value={`XAF ${collectedRevenue.toLocaleString()}`} bgColor="#2ecc71" icon={DollarSign} />

                <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h3>{t('dashboard.recent_activity')}</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {recentActivity.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>{t('dashboard.no_recent_activity')}</p>}
                        {recentActivity.map((booking, idx) => (
                            <li key={idx} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>{booking.serviceName}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{t('dashboard.client')} {booking.clientName}</div>
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: booking.status === 'PENDING' ? '#f59e0b' : '#10b981' }}>{t(`status.${booking.status}`)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="card">
                    <h3>{t('dashboard.technician_status')}</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {technicians.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>{t('dashboard.no_technicians')}</p>}
                        {technicians.map((tech) => (
                            <li key={tech.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                                <div>
                                    <div style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>{tech.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{tech.specialization || t('dashboard.general_technician')}</div>
                                </div>
                                <span style={{ color: tech.status === 'AVAILABLE' ? '#10b981' : '#f59e0b', fontWeight: '600', fontSize: '0.85rem' }}>
                                    {t(`status.${tech.status || 'AVAILABLE'}`)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Financial Overview & Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '0.5rem' }}>

                {/* Real Financial Overview */}
                <div className="card" style={{ padding: '1.5rem', backgroundColor: 'var(--color-surface)', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '1.1rem', fontWeight: 600 }}>{t('dashboard.financial_overview_title')}</h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{t('dashboard.live_data')}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Total Expected Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: 'var(--color-bg-app)', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></div>
                                <span style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>{t('dashboard.total_expected_revenue')}</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#3b82f6', fontSize: '1.1rem' }}>{formatCurrency(totalExpectedRevenue)}</span>
                        </div>

                        {/* Collected Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: 'var(--color-bg-app)', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                                <span style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>{t('dashboard.collected_revenue')}</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#10b981', fontSize: '1.1rem' }}>{formatCurrency(collectedRevenue)}</span>
                        </div>

                        {/* Outstanding Revenue */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', backgroundColor: 'var(--color-bg-app)', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
                                <span style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>{t('dashboard.outstanding_balance')}</span>
                            </div>
                            <span style={{ fontWeight: '700', color: '#f59e0b', fontSize: '1.2rem' }}>{formatCurrency(outstandingRevenue)}</span>
                        </div>
                    </div>
                </div>

                {/* Revenue Breakdown Pie Chart */}
                <div className="card" style={{ padding: '1.5rem', backgroundColor: 'var(--color-surface)', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-main)', fontSize: '1.1rem', fontWeight: 600 }}>{t('dashboard.revenue_breakdown')}</h3>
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
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                                {t('dashboard.no_financial_data')}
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
                                        <span style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', fontWeight: '500' }}>{item.name}</span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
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
