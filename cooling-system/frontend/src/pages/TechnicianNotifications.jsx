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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>

                {/* Active Job Card */}
                <div
                    onClick={() => navigate('/technician/job')}
                    style={{
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Amber gradient for Technician
                        borderRadius: '16px',
                        padding: '2rem',
                        color: 'white',
                        boxShadow: '0 10px 15px -3px rgba(245, 158, 11, 0.3)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}><JobIcon /></div>
                        <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>Active Assignment</span>
                    </div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>Ticket #1234</h2>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', opacity: 0.9 }}>
                        AC Repair • Downtown Branch
                    </div>
                    <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.1 }}>
                        <svg width="150" height="150" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                    </div>
                </div>

                {/* Performance Card */}
                <div style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Blue gradient
                    borderRadius: '16px',
                    padding: '2rem',
                    color: 'white',
                    boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
                    position: 'relative'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}><CheckCircleIcon /></div>
                        <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>Weekly Performance</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>12 Jobs</h2>
                            <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>Completed this week</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>4.8 ★</div>
                            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Avg Rating</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications Section */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>Recent Updates</h3>
                    <span style={{ backgroundColor: '#ef4444', color: 'white', fontSize: '0.75rem', padding: '0.1rem 0.5rem', borderRadius: '10px', fontWeight: 'bold' }}>{notifications.length} New</span>
                </div>

                <div style={{ display: 'grid', gap: '1rem' }}>
                    {notifications.map(note => (
                        <div key={note.id} style={{
                            backgroundColor: 'var(--color-surface)',
                            padding: '1.25rem',
                            borderRadius: '12px',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                            border: '1px solid var(--color-border)',
                            borderLeft: note.important ? '4px solid #ef4444' : '4px solid var(--color-border)',
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'flex-start'
                        }}>
                            <div style={{
                                backgroundColor: note.important ? '#fee2e2' : 'var(--color-border)',
                                color: note.important ? '#ef4444' : 'var(--color-text-muted)',
                                padding: '0.5rem',
                                borderRadius: '8px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <BellIcon />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <span style={{ fontWeight: '600', color: 'var(--color-text-main)' }}>{note.title}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{note.time}</span>
                                </div>
                                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{note.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default TechnicianNotifications;
