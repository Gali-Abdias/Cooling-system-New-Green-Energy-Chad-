import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { useLanguage } from '../context/LanguageContext';

import { Bell, Wrench } from 'lucide-react';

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

    // Create a simple notification feed from the newest 3 actionable/updated items
    const generateNotifications = () => {
        const notifs = [];
        if (invoices && invoices.length > 0) {
            const unpaid = invoices.filter(i => i.status !== 'PAID');
            if (unpaid.length > 0) notifs.push(`• You have ${unpaid.length} unpaid invoice(s)`); // Needs specialized i18n later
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
        <div>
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
                        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                    + Request Support
                </button>
            </header>

            {/* Top Cards Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>

                {/* Blue Card - My Services */}
                <div style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', // Vibrant Blue
                    borderRadius: '16px',
                    padding: '2rem',
                    color: 'white',
                    boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.4)',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                    onClick={() => navigate('/client/bookings')}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 20px -3px rgba(59, 130, 246, 0.5)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(59, 130, 246, 0.4)'; }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '0.6rem', backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: '12px', display: 'flex' }}><Wrench size={26} color="white" /></div>
                        <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{t('client_dashboard.active_contracts')}</span>
                    </div>
                    <h2 style={{ fontSize: '3rem', fontWeight: '800', margin: 0, letterSpacing: '-0.02em' }}>{activeServices}</h2>
                    <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>{t('client_dashboard.status')}</span>
                </div>

                {/* Amber Card - Notifications */}
                <div style={{
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Rich Amber
                    borderRadius: '16px',
                    padding: '2rem',
                    color: 'white',
                    boxShadow: '0 10px 15px -3px rgba(245, 158, 11, 0.4)',
                    position: 'relative',
                    transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 20px -3px rgba(245, 158, 11, 0.5)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(245, 158, 11, 0.4)'; }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '0.6rem', backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: '12px', display: 'flex' }}><Bell size={26} color="white" /></div>
                        <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{t('client_dashboard.recent_activity')}</span>
                    </div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>{notifications[0] === '• ' + t('client_dashboard.no_recent_activity') ? 0 : notifications.length}</h2>
                    <div style={{ marginTop: '0.75rem', fontSize: '0.95rem', opacity: 0.95, backgroundColor: 'rgba(0, 0, 0, 0.15)', padding: '0.75rem', borderRadius: '8px', minHeight: '60px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        {notifications.map((notif, idx) => (
                            <div key={idx} style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.8)' }}></div>
                                {notif.replace('• ', '')}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>
                        Equipment Performance
                    </h3>
                    <select style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-border)', color: 'var(--color-text-main)', backgroundColor: 'var(--color-surface)' }}>
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                    </select>
                </div>

                <div style={{ height: '350px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '2rem', position: 'relative', marginLeft: '3rem' }}>

                    {/* Y Axis Labels */}
                    <div style={{ position: 'absolute', left: '-40px', bottom: '32px', top: '0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.8rem', textAlign: 'right', width: '30px' }}>
                        <span>100%</span>
                        <span>75%</span>
                        <span>50%</span>
                        <span>25%</span>
                        <span>0%</span>
                    </div>

                    {/* Grid Lines */}
                    <div style={{ position: 'absolute', left: '0', right: '0', top: '0', bottom: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                        {[1, 2, 3, 4, 5].map(i => <div key={i} style={{ borderBottom: '1px dashed var(--color-border)', width: '100%', height: '1px' }}></div>)}
                    </div>

                    {/* Bars with Gradients */}
                    <Bar label="Unit A-01" val1={80} val2={60} />
                    <Bar label="Unit A-02" val1={95} val2={40} />
                    <Bar label="Unit B-01" val1={50} val2={75} highlight />
                    <Bar label="Unit B-02" val1={85} val2={65} />
                    <Bar label="Cooling Twr" val1={70} val2={80} />

                </div>
            </div>
        </div>
    );
};

const Bar = ({ label, val1, val2, highlight }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', height: '100%', justifyContent: 'flex-end', zIndex: 1, cursor: 'pointer', transition: 'transform 0.2s' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '100%' }}>

            {/* Bar 1 - Efficiency */}
            <div style={{
                width: '24px',
                height: `${val1}%`,
                background: highlight ? 'linear-gradient(to top, #10b981, #60a5fa)' : 'var(--color-border)',
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.5s ease-out',
                position: 'relative'
            }}>
                {highlight && <div style={{ position: 'absolute', top: '-35px', left: '50%', transform: 'translateX(-50%)', background: 'var(--color-text-main)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>Eff: {val1}%</div>}
            </div>

            {/* Bar 2 - Load */}
            <div style={{
                width: '24px',
                height: `${val2}%`,
                background: highlight ? 'linear-gradient(to top, #8b5cf6, #a78bfa)' : 'var(--color-border)',
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.5s ease-out 0.1s'
            }}></div>
        </div>
        <span style={{ fontSize: '0.85rem', color: highlight ? 'var(--color-text-main)' : 'var(--color-text-muted)', fontWeight: highlight ? '600' : '400' }}>{label}</span>
    </div>
);

export default ClientDashboard;
