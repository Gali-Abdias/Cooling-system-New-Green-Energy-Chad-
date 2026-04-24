import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { useLanguage } from '../context/LanguageContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { Bell, Wrench, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';

const ClientDashboard = () => {
    // User context is passed from ClientLayout
    const { user } = useOutletContext();
    const navigate = useNavigate();

    // Dynamic Data
    const { bookings } = useServices();
    const { invoices } = useBilling();
    const { t } = useLanguage();

    // Calculations
    const activeServices = bookings ? bookings.filter(b => b.status !== 'COMPLETED' && b.status !== 'CANCELLED').length : 0;

    // Chart Data - Representing trend over the last 7 days
    const chartData = [
        { day: 'Mon', efficiency: 82, load: 45 },
        { day: 'Tue', efficiency: 88, load: 52 },
        { day: 'Wed', efficiency: 85, load: 48 },
        { day: 'Thu', efficiency: 92, load: 61 },
        { day: 'Fri', efficiency: 90, load: 55 },
        { day: 'Sat', efficiency: 95, load: 42 },
        { day: 'Sun', efficiency: 93, load: 38 },
    ];

    const unitHealth = [
        { id: 'Unit A-01', status: 'Healthy', efficiency: '88%', health: 95, color: '#10b981' },
        { id: 'Unit A-02', status: 'Optimal', efficiency: '92%', health: 98, color: '#3b82f6' },
        { id: 'Unit B-01', status: 'Warning', efficiency: '74%', health: 70, color: '#f59e0b' },
        { id: 'Cooling Twr', status: 'Healthy', efficiency: '85%', health: 90, color: '#8b5cf6' },
    ];

    const generateNotifications = () => {
        const notifs = [];
        if (invoices && invoices.length > 0) {
            const unpaid = invoices.filter(i => i.status !== 'PAID');
            if (unpaid.length > 0) notifs.push(`• You have ${unpaid.length} unpaid invoice(s)`);
        }
        if (bookings && bookings.length > 0) {
            const recent = bookings[bookings.length - 1];
            notifs.push(`• Request "${recent.serviceName}" is ${t(`status.${recent.status}`)}`);
        }
        if (notifs.length === 0) {
            notifs.push(`• ${t('client_dashboard.no_recent_activity')}`);
        }
        return notifs.slice(0, 3);
    };

    const notifications = generateNotifications();

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>{t('client_dashboard.welcome')}, {user.fullName ? user.fullName.split(' ')[0] : 'Client'}! 👋</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>{t('client_dashboard.manage_services')}</p>
                </div>
                <button
                    onClick={() => navigate('/client/services')}
                    className="btn-shine"
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#059669',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 4px 6px -1px rgba(5, 150, 105, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    + Request Support
                </button>
            </header>

            {/* Top Cards Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <DashboardCard
                    title={t('client_dashboard.active_contracts')}
                    value={activeServices}
                    variant="blue"
                    icon={Wrench}
                    subtitle={t('client_dashboard.status')}
                    onClick={() => navigate('/client/bookings')}
                />

                <DashboardCard
                    title={t('client_dashboard.recent_activity')}
                    value={notifications[0] === '• ' + t('client_dashboard.no_recent_activity') ? 0 : notifications.length}
                    variant="orange"
                    icon={Bell}
                >
                    <div style={{ marginTop: '0.25rem', fontSize: '0.92rem', opacity: 0.95, backgroundColor: 'rgba(0, 0, 0, 0.12)', padding: '0.75rem', borderRadius: '10px', minHeight: '60px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        {notifications.map((notif, idx) => (
                            <div key={idx} style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)' }}></div>
                                {notif.replace('• ', '')}
                            </div>
                        ))}
                    </div>
                </DashboardCard>
            </div>

            {/* Equipment Health Overview Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                
                {/* Main Performance Chart Card */}
                <div style={{ 
                    backgroundColor: 'var(--color-surface)', 
                    borderRadius: '20px', 
                    padding: '2rem', 
                    boxShadow: 'var(--shadow-md)', 
                    border: '1px solid var(--color-border)',
                    position: 'relative'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                        <div>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Activity size={24} color="#3b82f6" />
                                System Performance
                            </h3>
                            <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>Real-time efficiency vs load monitoring</p>
                        </div>
                        <select style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border)', color: 'var(--color-text-main)', backgroundColor: 'var(--color-bg-app)', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}>
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>

                    {/* Quick Health Badges */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                        {unitHealth.map(unit => (
                            <div key={unit.id} style={{ 
                                padding: '0.75rem 1rem', 
                                backgroundColor: 'var(--color-bg-app)', 
                                borderRadius: '12px', 
                                border: `1px solid ${unit.color}33`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                flex: '1',
                                minWidth: '160px'
                            }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: unit.color }}></div>
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-text-main)' }}>{unit.id}</span>
                                    <span style={{ fontSize: '0.75rem', color: unit.color }}>{unit.status} • {unit.efficiency}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Interactive Area Chart */}
                    <div style={{ width: '100%', height: 350, marginTop: '1rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                <XAxis 
                                    dataKey="day" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                                    unit="%"
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: 'var(--color-surface)', 
                                        borderRadius: '12px', 
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-lg)'
                                    }}
                                    itemStyle={{ fontSize: '0.85rem', fontWeight: '600' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="efficiency" 
                                    stroke="#10b981" 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorEff)" 
                                    animationDuration={1500}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="load" 
                                    stroke="#3b82f6" 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorLoad)" 
                                    animationDuration={1500}
                                    animationBegin={300}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Chart Legend Footer */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#10b981' }}></div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>Efficiency Rate</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#3b82f6' }}></div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>System Load</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;
