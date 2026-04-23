import React from 'react';
import { useNavigate } from 'react-router-dom';

// Icons
const JobIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
const BellIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const CheckCircleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;

const TechnicianNotifications = () => {
    const navigate = useNavigate();
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user')) || { fullName: 'Technician' };
    const firstName = user.fullName ? user.fullName.split(' ')[0] : user.username;

    // Mock Notifications
    const notifications = [
        { id: 1, title: 'New Job Assigned', message: 'Ticket #1234: AC Repair @ Downtown', time: '10 mins ago', important: true },
        { id: 2, title: 'Team Meeting', message: 'Sync at 9:00 AM tomorrow', time: '2 hours ago', important: false },
        { id: 3, title: 'System Maintenance', message: 'App downtime at 2 AM', time: 'Yesterday', important: false },
    ];

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>

            {/* Header */}
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.25rem' }}>
                    Hello, {firstName}! 👋
                </h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>{today}</p>
            </header>

            {/* KPI Cards Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>

                {/* Active Job Card */}
                <div
                    onClick={() => navigate('/technician/job')}
                    style={{
                        background: 'linear-gradient(135deg, #FF9A44 0%, #FC6076 100%)', // Vibrant premium gradient
                        borderRadius: '24px',
                        padding: '2rem',
                        color: 'white',
                        boxShadow: '0 20px 40px -10px rgba(252, 96, 118, 0.4)',
                        cursor: 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative',
                        overflow: 'hidden',
                        border: '1px solid rgba(255,255,255,0.2)'
                    }}
                    onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                        e.currentTarget.style.boxShadow = '0 30px 60px -12px rgba(252, 96, 118, 0.5)';
                    }}
                    onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)';
                        e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(252, 96, 118, 0.4)';
                    }}
                >
                    {/* Animated background circle */}
                    <div style={{
                        position: 'absolute',
                        top: '-10%',
                        right: '-10%',
                        width: '150px',
                        height: '150px',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 70%)',
                        borderRadius: '50%',
                        zIndex: 0
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
                                    <JobIcon />
                                </div>
                                <span style={{ fontSize: '1.1rem', fontWeight: '600', letterSpacing: '0.5px' }}>Active Assignment</span>
                            </div>
                            <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', backdropFilter: 'blur(5px)' }}>In Progress</span>
                        </div>
                        
                        <h2 style={{ fontSize: '2.8rem', fontWeight: '900', margin: '0 0 0.5rem 0', letterSpacing: '-1px', textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Ticket #1234</h2>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', opacity: 0.95, fontWeight: '500' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                            AC Repair • Downtown Branch
                        </div>
                    </div>
                    <div style={{ position: 'absolute', right: '-15px', bottom: '-20px', opacity: 0.15, transform: 'rotate(-15deg)', transition: 'transform 0.3s ease' }}>
                        <svg width="160" height="160" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                    </div>
                </div>

                {/* Performance Card */}
                <div style={{
                    background: 'linear-gradient(135deg, #0ba360 0%, #3cba92 100%)', // Premium emerald/mint gradient
                    borderRadius: '24px',
                    padding: '2rem',
                    color: 'white',
                    boxShadow: '0 20px 40px -10px rgba(11, 163, 96, 0.4)',
                    position: 'relative',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                onMouseOver={e => {
                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 30px 60px -12px rgba(11, 163, 96, 0.5)';
                }}
                onMouseOut={e => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(11, 163, 96, 0.4)';
                }}
                >
                    {/* Decorative blur blob */}
                    <div style={{
                        position: 'absolute',
                        bottom: '-20%',
                        left: '-10%',
                        width: '200px',
                        height: '200px',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)',
                        borderRadius: '50%',
                        zIndex: 0
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
                                <CheckCircleIcon />
                            </div>
                            <span style={{ fontSize: '1.1rem', fontWeight: '600', letterSpacing: '0.5px' }}>Weekly Performance</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                            <div>
                                <h2 style={{ fontSize: '3rem', fontWeight: '900', margin: '0 0 0.25rem 0', lineHeight: 1, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>12 <span style={{ fontSize: '1.5rem', fontWeight: '600', opacity: 0.9 }}>Jobs</span></h2>
                                <span style={{ fontSize: '1rem', opacity: 0.9, fontWeight: '500' }}>Completed this week</span>
                            </div>
                            <div style={{ textAlign: 'right', backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.75rem 1rem', borderRadius: '16px', backdropFilter: 'blur(5px)' }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    4.8 <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                </div>
                                <span style={{ fontSize: '0.85rem', opacity: 0.9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>Avg Rating</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications Section */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>Recent Updates</h3>
                        <span style={{ backgroundColor: '#fee2e2', color: '#ef4444', fontSize: '0.8rem', padding: '0.25rem 0.75rem', borderRadius: '20px', fontWeight: '700' }}>{notifications.length} New</span>
                    </div>
                    <button style={{ background: 'none', border: 'none', color: '#3b82f6', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>Mark all as read</button>
                </div>

                <div style={{ display: 'grid', gap: '1rem' }}>
                    {notifications.map(note => (
                        <div key={note.id} style={{
                            backgroundColor: 'var(--color-surface, #ffffff)',
                            padding: '1.5rem',
                            borderRadius: '16px',
                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)',
                            border: '1px solid var(--color-border)',
                            borderLeft: note.important ? '4px solid #ef4444' : '4px solid transparent',
                            display: 'flex',
                            gap: '1.25rem',
                            alignItems: 'flex-start',
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                            cursor: 'pointer'
                        }}
                        onMouseOver={e => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)';
                        }}
                        onMouseOut={e => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)';
                        }}
                        >
                            <div style={{
                                backgroundColor: note.important ? '#fee2e2' : 'var(--color-bg-secondary, #f3f4f6)',
                                color: note.important ? '#ef4444' : 'var(--color-text-muted)',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <BellIcon />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--color-text-main)', fontSize: '1.1rem' }}>{note.title}</span>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: '500', backgroundColor: 'var(--color-bg-secondary, #f3f4f6)', padding: '0.2rem 0.6rem', borderRadius: '12px' }}>{note.time}</span>
                                </div>
                                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>{note.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default TechnicianNotifications;
