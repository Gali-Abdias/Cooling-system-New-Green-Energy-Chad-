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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>

                {/* Active Job Card */}
                <div
                    onClick={() => navigate('/technician/job')}
                    style={{
                        backgroundColor: '#f59e0b',
                        borderRadius: '10px',
                        padding: '1.5rem',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', opacity: 0.9 }}>Active Assignment</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '0.25rem' }}>Ticket #1234</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>AC Repair • Downtown Branch</div>
                    </div>
                    <div style={{
                        width: '44px', height: '44px', borderRadius: '50%',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <JobIcon />
                    </div>
                </div>

                {/* Performance Card */}
                <div style={{
                    backgroundColor: '#10b981',
                    borderRadius: '10px',
                    padding: '1.5rem',
                    color: 'white',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', opacity: 0.9 }}>Weekly Performance</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '0.25rem' }}>12 Jobs</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>Completed this week</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: '700' }}>4.8 ★</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.85, marginTop: '0.2rem' }}>Avg Rating</div>
                    </div>
                </div>
            </div>

            {/* Notifications Section */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>Recent Updates</h3>
                    <span style={{ backgroundColor: '#fee2e2', color: '#ef4444', fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: '600' }}>{notifications.length} New</span>
                </div>

                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {notifications.map(note => (
                        <div key={note.id} style={{
                            backgroundColor: 'var(--color-surface, #ffffff)',
                            padding: '1.1rem 1.25rem',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            borderLeft: note.important ? '3px solid #ef4444' : '1px solid var(--color-border)',
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'flex-start',
                        }}>
                            <div style={{
                                color: note.important ? '#ef4444' : 'var(--color-text-muted)',
                                marginTop: '2px', flexShrink: 0
                            }}>
                                <BellIcon />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                    <span style={{ fontWeight: '600', color: 'var(--color-text-main)', fontSize: '0.95rem' }}>{note.title}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{note.time}</span>
                                </div>
                                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{note.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default TechnicianNotifications;
