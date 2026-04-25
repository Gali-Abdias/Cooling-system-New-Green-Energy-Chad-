import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// Icons
const JobIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
const BellIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const CheckCircleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const ActivityIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;

const TechnicianNotifications = () => {
    const navigate = useNavigate();
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user')) || { fullName: 'Technician' };
    const firstName = user.fullName ? user.fullName.split(' ')[0] : user.username;

    const [activeJob, setActiveJob] = useState(null);
    const [weeklyJobs, setWeeklyJobs] = useState(0);
    const [monthlyJobs, setMonthlyJobs] = useState(0);
    const [totalCompleted, setTotalCompleted] = useState(0);
    const [recentActivity, setRecentActivity] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get('/interventions');
                const all = response.data;

                // Filter interventions assigned to this technician
                const mine = all.filter(i => i.technician && Number(i.technician.id) === Number(user.id));

                // Active assignment: first IN_PROGRESS job, or the upcoming assigned job
                const active = mine.find(i => i.status === 'IN_PROGRESS') || 
                               mine.find(i => ['PENDING', 'ACCEPTED', 'SCHEDULED'].includes(i.status)) || null;
                setActiveJob(active);

                // Weekly performance: COMPLETED in the last 7 days
                const oneWeekAgo = new Date();
                oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                const completedThisWeek = mine.filter(i =>
                    i.status === 'COMPLETED' &&
                    i.scheduledEnd &&
                    new Date(i.scheduledEnd) >= oneWeekAgo
                );
                setWeeklyJobs(completedThisWeek.length);

                // Monthly performance: COMPLETED in the current month
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const completedThisMonth = mine.filter(i =>
                    i.status === 'COMPLETED' &&
                    i.scheduledEnd &&
                    new Date(i.scheduledEnd) >= startOfMonth
                );
                setMonthlyJobs(completedThisMonth.length);

                // Total completed
                setTotalCompleted(mine.filter(i => i.status === 'COMPLETED').length);

                // Recent Activity: last 5 non-pending interventions
                const recent = mine
                    .filter(i => i.status !== 'PENDING')
                    .sort((a, b) => new Date(b.scheduledEnd || b.scheduledStart) - new Date(a.scheduledEnd || a.scheduledStart))
                    .slice(0, 5);
                setRecentActivity(recent);

                // Notifications: pending/assigned jobs assigned to me
                const pending = mine
                    .filter(i => i.status === 'PENDING' || i.status === 'ACCEPTED')
                    .slice(0, 5)
                    .map(i => ({
                        id: i.id,
                        title: 'New Job Assigned',
                        message: `${i.title || 'Intervention'} — ${i.location || 'Location TBD'}`,
                        time: i.scheduledStart
                            ? new Date(i.scheduledStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                            : 'Scheduled',
                        important: i.priority === 'HIGH' || i.priority === 'EMERGENCY',
                    }));
                setNotifications(pending);
            } catch (error) {
                console.error('Failed to load dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user.id]);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif", paddingBottom: '3rem' }}>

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
                    onClick={() => activeJob && navigate('/technician/job')}
                    style={{
                        backgroundColor: '#f59e0b',
                        borderRadius: '10px',
                        padding: '1.5rem',
                        color: 'white',
                        cursor: activeJob ? 'pointer' : 'default',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', opacity: 0.9 }}>Active Assignment</div>
                        {loading ? (
                            <div style={{ fontSize: '1rem', opacity: 0.8 }}>Loading...</div>
                        ) : activeJob ? (
                            <>
                                <div style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '0.25rem' }}>Ticket #{activeJob.id}</div>
                                <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>{activeJob.title}{activeJob.location ? ` • ${activeJob.location}` : ''}</div>
                            </>
                        ) : (
                            <div style={{ fontSize: '1rem', opacity: 0.85 }}>No active job</div>
                        )}
                    </div>
                    <div style={{
                        width: '44px', height: '44px', borderRadius: '50%',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <JobIcon />
                    </div>
                </div>

                {/* Weekly Performance Card */}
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
                        <div style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                            {loading ? '...' : `${weeklyJobs} Jobs`}
                        </div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>Completed this week</div>
                    </div>
                    <div style={{
                        width: '44px', height: '44px', borderRadius: '50%',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <CheckCircleIcon />
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2.5rem' }}>
                
                {/* Left Column: Notifications & Activity */}
                <div>
                    {/* Pending Jobs Section */}
                    <div style={{ marginBottom: '2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>Pending Jobs</h3>
                            {notifications.length > 0 && (
                                <span style={{ backgroundColor: '#fee2e2', color: '#ef4444', fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: '600' }}>
                                    {notifications.length} New
                                </span>
                            )}
                        </div>

                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {loading ? (
                                <p style={{ color: 'var(--color-text-muted)' }}>Loading...</p>
                            ) : notifications.length === 0 ? (
                                <p style={{ color: 'var(--color-text-muted)' }}>No pending jobs assigned to you.</p>
                            ) : notifications.map(note => (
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

                    {/* Recent Activity Section */}
                    <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.25rem' }}>Recent Activity</h3>
                        <div style={{ backgroundColor: 'var(--color-surface, #ffffff)', borderRadius: '10px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                            {loading ? (
                                <p style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>Loading activity...</p>
                            ) : recentActivity.length === 0 ? (
                                <p style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>No recent activity.</p>
                            ) : recentActivity.map((activity, index) => (
                                <div key={activity.id} style={{ 
                                    padding: '1rem 1.5rem', 
                                    borderBottom: index !== recentActivity.length - 1 ? '1px solid var(--color-border)' : 'none',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600', color: 'var(--color-text-main)', fontSize: '0.95rem' }}>{activity.title || 'Intervention'}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Client: {activity.client?.fullName || activity.client?.username || 'Unknown'}</div>
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.85rem', 
                                        fontWeight: '600', 
                                        color: activity.status === 'COMPLETED' ? '#10b981' : activity.status === 'IN_PROGRESS' ? '#f59e0b' : '#ef4444' 
                                    }}>
                                        {activity.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Performance Stats */}
                <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.25rem' }}>Work Performance</h3>
                    
                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div style={{ backgroundColor: 'var(--color-surface, #ffffff)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <CheckCircleIcon />
                            </div>
                            <div>
                                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.25rem' }}>Monthly Jobs</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-text-main)' }}>{loading ? '...' : monthlyJobs}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Completed this month</div>
                            </div>
                        </div>

                        <div style={{ backgroundColor: 'var(--color-surface, #ffffff)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#fff7ed', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <ActivityIcon />
                            </div>
                            <div>
                                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.25rem' }}>Lifetime Tasks</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-text-main)' }}>{loading ? '...' : totalCompleted}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Total successful jobs</div>
                            </div>
                        </div>

                        {/* Efficiency Tip / Context */}
                        <div style={{ backgroundColor: '#f0f9ff', padding: '1.25rem', borderRadius: '10px', border: '1px solid #bae6fd' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0369a1', fontWeight: '700', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                💡 Tip for Today
                            </div>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#0c4a6e', lineHeight: '1.4' }}>
                                Keep your status updated in real-time. This helps the manager assign the most relevant tickets to you based on your location and availability.
                            </p>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
};

export default TechnicianNotifications;
