import React, { useMemo } from 'react';
import { useServices } from '../context/ServiceContext';

const TechnicianReport = () => {
    const { bookings } = useServices();
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const currentTechId = user.id ? Number(user.id) : null;

    const [filter, setFilter] = React.useState('ALL'); // ALL, COMPLETED, ISSUE, PENDING

    // Filter jobs for this technician
    const completedJobs = useMemo(() => {
        return bookings.filter(b =>
            Number(b.technicianId) === currentTechId && b.status === 'COMPLETED'
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [bookings, currentTechId]);

    const activeIssues = useMemo(() => {
        return bookings.filter(b => 
            Number(b.technicianId) === currentTechId && b.description?.includes('[ISSUE REPORTED]')
        );
    }, [bookings, currentTechId]);

    const pendingJobs = useMemo(() => {
        return bookings.filter(b => 
            Number(b.technicianId) === currentTechId && 
            b.status !== 'COMPLETED' && b.status !== 'CANCELLED'
        );
    }, [bookings, currentTechId]);

    const filteredActivity = useMemo(() => {
        let base = bookings.filter(b => Number(b.technicianId) === currentTechId);
        
        if (filter === 'COMPLETED') {
            base = base.filter(b => b.status === 'COMPLETED');
        } else if (filter === 'ISSUE') {
            base = base.filter(b => b.description?.includes('[ISSUE'));
        } else if (filter === 'PENDING') {
            base = base.filter(b => b.status !== 'COMPLETED' && b.status !== 'CANCELLED' && !b.description?.includes('[ISSUE'));
        } else {
            // ALL - include everything that has some activity (completed or issue or current)
            base = base.filter(b => b.status === 'COMPLETED' || b.description?.includes('[ISSUE') || (b.status !== 'CANCELLED'));
        }

        return base.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [bookings, currentTechId, filter]);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif", padding: '2rem' }}>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>My Performance Report</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Detailed summary of your field activities and service metrics.</p>
                </div>
                {filter !== 'ALL' && (
                    <button 
                        onClick={() => setFilter('ALL')}
                        style={{
                            padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)',
                            fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem'
                        }}>
                        ← Show All Activity
                    </button>
                )}
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                {/* Stat Card: Completed */}
                <div 
                    onClick={() => setFilter('COMPLETED')}
                    style={{ 
                        backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', 
                        border: filter === 'COMPLETED' ? '2px solid #10b981' : '1px solid var(--color-border)', 
                        boxShadow: filter === 'COMPLETED' ? '0 0 15px rgba(16, 185, 129, 0.2)' : '0 4px 6px rgba(0,0,0,0.02)',
                        cursor: 'pointer', transition: 'all 0.2s',
                        transform: filter === 'COMPLETED' ? 'translateY(-4px)' : 'none'
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#10b981', textTransform: 'uppercase' }}>Efficiency</span>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-main)' }}>{completedJobs.length}</div>
                    <div style={{ fontSize: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Total Jobs Completed</div>
                </div>

                {/* Stat Card: Issues */}
                <div 
                    onClick={() => setFilter('ISSUE')}
                    style={{ 
                        backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', 
                        border: filter === 'ISSUE' ? '2px solid #ef4444' : '1px solid var(--color-border)', 
                        boxShadow: filter === 'ISSUE' ? '0 0 15px rgba(239, 68, 68, 0.2)' : '0 4px 6px rgba(0,0,0,0.02)',
                        cursor: 'pointer', transition: 'all 0.2s',
                        transform: filter === 'ISSUE' ? 'translateY(-4px)' : 'none'
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#ef4444', textTransform: 'uppercase' }}>Attention</span>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-main)' }}>{activeIssues.length}</div>
                    <div style={{ fontSize: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Active Field Issues</div>
                </div>

                {/* Stat Card: Pending */}
                <div 
                    onClick={() => setFilter('PENDING')}
                    style={{ 
                        backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', 
                        border: filter === 'PENDING' ? '2px solid #3b82f6' : '1px solid var(--color-border)', 
                        boxShadow: filter === 'PENDING' ? '0 0 15px rgba(59, 130, 246, 0.2)' : '0 4px 6px rgba(0,0,0,0.02)',
                        cursor: 'pointer', transition: 'all 0.2s',
                        transform: filter === 'PENDING' ? 'translateY(-4px)' : 'none'
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#3b82f6', textTransform: 'uppercase' }}>Schedule</span>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-main)' }}>{pendingJobs.length}</div>
                    <div style={{ fontSize: '1rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Jobs in Queue</div>
                </div>
            </div>

            <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '20px', border: '1px solid var(--color-border)', padding: '2.5rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--color-text-main)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {filter === 'ALL' ? 'Activity & Service Log' : `${filter.charAt(0) + filter.slice(1).toLowerCase()} Activity Log`}
                </h2>
                
                {filteredActivity.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <p>No {filter !== 'ALL' ? filter.toLowerCase() : ''} activity found.</p>
                        {filter !== 'ALL' && (
                            <button onClick={() => setFilter('ALL')} style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', textDecoration: 'underline' }}>
                                View all activity instead
                            </button>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {filteredActivity.map(item => {
                            const isIssue = item.description?.includes('[ISSUE REPORTED]');
                            const statusColor = isIssue ? '#ef4444' : (item.status === 'COMPLETED' ? '#10b981' : '#3b82f6');
                            
                            return (
                                <div key={item.id} style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center', 
                                    padding: '1.5rem', 
                                    backgroundColor: 'var(--color-bg-app)', 
                                    borderRadius: '16px', 
                                    border: '1px solid var(--color-border)', 
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* Left Accent Bar */}
                                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '6px', backgroundColor: statusColor }} />
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', paddingLeft: '0.5rem' }}>
                                        <div>
                                            <div style={{ fontWeight: '800', color: 'var(--color-text-main)', fontSize: '1.1rem', marginBottom: '0.3rem' }}>{item.serviceName}</div>
                                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                                <span><strong>ID:</strong> #{item.id}</span>
                                                <span><strong>DATE:</strong> {item.date}</span>
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                                                <strong>LOCATION:</strong> {item.address}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ 
                                            fontSize: '0.7rem', fontWeight: '900', letterSpacing: '0.1em',
                                            color: isIssue ? '#be123c' : (item.status === 'COMPLETED' ? '#065f46' : '#1e40af'),
                                            backgroundColor: isIssue ? '#fff1f2' : (item.status === 'COMPLETED' ? '#dcfce7' : '#dbeafe'),
                                            padding: '0.6rem 1.2rem', borderRadius: '12px', textTransform: 'uppercase'
                                        }}>
                                            {isIssue ? 'REPORTED ISSUE' : item.status}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TechnicianReport;
