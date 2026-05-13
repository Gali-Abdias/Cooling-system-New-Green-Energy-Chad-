import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import api from '../services/api';

const Technicians = () => {
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');
    const { bookings, updateBooking } = useServices();
    const [technicians, setTechnicians] = useState([]);
    const [selectedTech, setSelectedTech] = useState(null);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showPerfModal, setShowPerfModal] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState(null);

    useEffect(() => {
        fetchTechnicians();
    }, []);

    const fetchTechnicians = async () => {
        try {
            // Fetch all users and filter for technicians to ensure visibility
            const response = await api.get('/users');
            const techUsers = response.data.filter(user => user.role === 'TECHNICIAN').map(user => ({
                id: user.id,
                name: user.fullName || user.username,
                status: user.status || 'Active', // Default to Active if not set
                phone: user.phone || 'N/A',
                latitude: user.latitude || '40.7128', // Mock default
                longitude: user.longitude || '-74.0060',
                stats: user.stats || null // Keep existing stats if available
            }));

            if (techUsers.length === 0) {
                // Fallback only if absolutely no technicians found in DB (dev mode)
                // No technicians found
                setTechnicians([]);
            } else {
                setTechnicians(techUsers);
            }
        } catch (error) {
            console.error('Error fetching technicians:', error);
            // Fallback mock data on error
            // Fallback to empty on error
            setTechnicians([]);
        }
    };

    const handleAssignClick = (tech) => {
        setSelectedTech(tech);
        setShowAssignModal(true);
    };

    const handleViewPerformance = (tech) => {
        // Filter all completed jobs for this technician from real bookings
        const realCompletedJobs = bookings.filter(b => 
            Number(b.technicianId) === tech.id && 
            b.status === 'COMPLETED'
        ).sort((a, b) => new Date(b.date) - new Date(a.date));

        // Calculate real stats
        const now = new Date();
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        const oneMonthAgo = new Date();
        oneMonthAgo.setDate(now.getDate() - 30);

        const weekly = realCompletedJobs.filter(j => new Date(j.date) >= oneWeekAgo).length;
        const monthly = realCompletedJobs.filter(j => new Date(j.date) >= oneMonthAgo).length;

        const stats = {
            weekly,
            monthly,
            total: realCompletedJobs.length,
            recentJobs: realCompletedJobs // Full list
        };
        
        setSelectedTech({ ...tech, stats });
        setShowPerfModal(true);
    };

    const handleAssignJob = (booking) => {
        const updated = {
            ...booking,
            status: 'ACCEPTED', // or ASSIGNED
            technicianId: selectedTech.id,
            technicianName: selectedTech.name,
            notes: booking.notes + ` (Assigned to ${selectedTech.name})`
        };
        updateBooking(updated);
        alert(`Job assigned to ${selectedTech.name} successfully!`);
        setShowAssignModal(false);
        setSelectedTech(null);
    };

    const closeModals = () => {
        setShowAssignModal(false);
        setShowPerfModal(false);
        setSelectedTech(null);
        setSelectedIssue(null);
    };

    // Filter assignable bookings (PENDING or ACCEPTED)
    const assignableBookings = bookings.filter(b => b.status === 'PENDING' || b.status === 'ACCEPTED');

    return (
        <div style={{ padding: '2rem', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>Field Technicians</h2>
                <p style={{ color: 'var(--color-text-muted)' }}>Monitor status and performance.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {technicians.map(tech => (
                    <div key={tech.id} className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid var(--color-border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                            <div style={{
                                width: '48px', height: '48px',
                                borderRadius: '50%', background: tech.status === 'Active' ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, #f59e0b, #d97706)',
                                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                marginRight: '1rem', fontWeight: 'bold', fontSize: '1.2rem'
                            }}>
                                {tech.name.charAt(0)}
                            </div>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-text-main)' }}>{tech.name}</h4>
                                <span style={{
                                    fontSize: '0.75rem', padding: '0.15rem 0.5rem', borderRadius: '10px',
                                    backgroundColor: tech.status === 'Active' ? '#dcfce7' : '#fef3c7',
                                    color: tech.status === 'Active' ? '#166534' : '#92400e',
                                    fontWeight: '600'
                                }}>
                                    {tech.status.toUpperCase()}
                                </span>
                            </div>
                        </div>

                        {/* Reported Issues Section */}
                        {(() => {
                            const reportedIssues = bookings.filter(b => 
                                Number(b.technicianId) === tech.id && 
                                b.description && b.description.includes('[ISSUE REPORTED]')
                            );
                            
                            if (reportedIssues.length === 0) return null;

                            return (
                                <div style={{ 
                                    marginTop: '0.5rem', 
                                    padding: '0.75rem', 
                                    backgroundColor: '#fff1f2', 
                                    borderRadius: '8px', 
                                    border: '1px solid #fecdd3'
                                }}>
                                    <div style={{ 
                                        fontSize: '0.7rem', 
                                        fontWeight: '800', 
                                        color: '#be123c', 
                                        textTransform: 'uppercase', 
                                        letterSpacing: '0.05em',
                                        marginBottom: '0.5rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem'
                                    }}>
                                        ⚠️ {reportedIssues.length} Reported Issue{reportedIssues.length > 1 ? 's' : ''}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        {reportedIssues.slice(0, 2).map(issue => {
                                            const issueText = issue.description.split('[ISSUE REPORTED]:')[1]?.trim() || 'No details';
                                            return (
                                                <div 
                                                    key={issue.id} 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedIssue({ ...issue, techName: tech.name, issueDetail: issueText });
                                                    }}
                                                    style={{ 
                                                        fontSize: '0.75rem', 
                                                        color: '#881337', 
                                                        lineHeight: '1.4', 
                                                        cursor: 'pointer',
                                                        textDecoration: 'underline dotted',
                                                        padding: '2px 0'
                                                    }}
                                                >
                                                    <span style={{ fontWeight: '700' }}>• {issue.serviceName}:</span> {issueText}
                                                </div>
                                            );
                                        })}
                                        {reportedIssues.length > 2 && (
                                            <div style={{ fontSize: '0.7rem', color: '#be123c', fontStyle: 'italic' }}>
                                                +{reportedIssues.length - 2} more issues...
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                            <button
                                onClick={() => handleViewPerformance(tech)}
                                style={{
                                    flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-surface)', color: 'var(--color-text-muted)', cursor: 'pointer', fontWeight: '500'
                                }}
                            >
                                Performance
                            </button>
                            {!isAdmin && tech.status === 'Active' && (
                                <button
                                    onClick={() => handleAssignClick(tech)}
                                    style={{
                                        flex: 1, padding: '0.5rem', borderRadius: '6px', border: 'none',
                                        backgroundColor: '#10b981', color: 'white', cursor: 'pointer', fontWeight: '600'
                                    }}
                                >
                                    Assign Job
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Assign Job Modal */}
            {showAssignModal && selectedTech && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }} onClick={closeModals}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: '12px', width: '500px', maxWidth: '90%', maxHeight: '80vh', overflowY: 'auto'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
                            <h3 style={{ margin: 0 }}>Assign Job to {selectedTech.name}</h3>
                            <p style={{ margin: '0.5rem 0 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Select a service request to assign.</p>
                        </div>
                        <div style={{ padding: '1rem' }}>
                            {assignableBookings.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No jobs available to assign.</div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {assignableBookings.map(booking => {
                                        const isAssigned = !!booking.technicianId;
                                        return (
                                            <div key={booking.id} style={{
                                                padding: '1rem', border: '1px solid var(--color-border)', borderRadius: '8px',
                                                cursor: isAssigned ? 'default' : 'pointer', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                backgroundColor: isAssigned ? 'var(--color-bg-app)' : 'transparent',
                                                opacity: isAssigned ? 0.7 : 1
                                            }}
                                                onClick={() => !isAssigned && handleAssignJob(booking)}
                                                onMouseOver={e => {
                                                    if (!isAssigned) { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.backgroundColor = 'var(--color-surface)'; }
                                                }}
                                                onMouseOut={e => {
                                                    if (!isAssigned) { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.backgroundColor = 'transparent'; }
                                                }}
                                            >
                                                <div>
                                                    <div style={{ fontWeight: '600', color: 'var(--color-text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        {booking.serviceName}
                                                        {isAssigned && (
                                                            <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', backgroundColor: '#e5e7eb', color: '#4b5563', borderRadius: '4px', fontWeight: 'bold' }}>
                                                                Assigned
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>{booking.date}</div>
                                                </div>
                                                {!isAssigned && (
                                                    <div style={{ fontWeight: 'bold', color: '#10b981', fontSize: '0.9rem' }}>
                                                        Assign →
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', textAlign: 'right' }}>
                            <button onClick={closeModals} style={{ padding: '0.5rem 1rem', border: '1px solid var(--color-border)', borderRadius: '6px', backgroundColor: 'var(--color-surface)', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Perf Modal */}
            {showPerfModal && selectedTech && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }} onClick={closeModals}>
                    <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', width: '600px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ padding: '2rem', borderBottom: '1px solid var(--color-border)' }}>
                            <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--color-text-main)' }}>Performance: {selectedTech.name}</h3>
                        </div>

                        <div style={{ padding: '2rem' }}>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-text-main)', marginBottom: '1rem' }}>Completed Jobs History</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                                {selectedTech.stats.recentJobs.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '8px', color: 'var(--color-text-muted)' }}>
                                        No completed jobs found for this technician.
                                    </div>
                                ) : (
                                    selectedTech.stats.recentJobs.map(job => (
                                        <div key={job.id} style={{ padding: '1rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 'bold', color: 'var(--color-text-main)' }}>{job.serviceName}</div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{job.date}</div>
                                            </div>
                                            <div style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.8rem' }}>✓ COMPLETED</div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-text-main)', marginBottom: '1rem' }}>Performance Summary</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Weekly</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>{selectedTech.stats.weekly}</div>
                                </div>
                                <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Monthly</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>{selectedTech.stats.monthly}</div>
                                </div>
                                <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Total</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>{selectedTech.stats.total}</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', textAlign: 'right' }}>
                            <button onClick={closeModals} style={{ padding: '0.75rem 2rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', cursor: 'pointer', fontWeight: 'bold' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Issue Detail Modal (Message style) */}
            {selectedIssue && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }} onClick={closeModals}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: '16px', width: '450px', 
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'hidden'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ padding: '1.5rem', backgroundColor: '#be123c', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Issue Report</h3>
                            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>ID: #{selectedIssue.id}</span>
                        </div>
                        <div style={{ padding: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fecdd3', color: '#be123c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                    {selectedIssue.techName.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 'bold', color: 'var(--color-text-main)' }}>{selectedIssue.techName}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Technician</div>
                                </div>
                                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--color-text-muted)' }}>SERVICE</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-main)' }}>{selectedIssue.serviceName}</div>
                                </div>
                            </div>

                            <div style={{ backgroundColor: '#fff1f2', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 'bold', color: '#be123c', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Message from Field</label>
                                <p style={{ margin: 0, color: '#881337', lineHeight: '1.6', fontSize: '1rem' }}>
                                    "{selectedIssue.issueDetail}"
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={closeModals} style={{ flex: 1, padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text-muted)', fontWeight: 'bold', cursor: 'pointer' }}>
                                    Close
                                </button>
                                <button 
                                    onClick={async () => {
                                        try {
                                            const updated = {
                                                ...selectedIssue,
                                                description: selectedIssue.description.replace('[ISSUE REPORTED]', '[ISSUE ACKNOWLEDGED]')
                                            };
                                            await updateBooking(updated);
                                            alert("Issue acknowledged and archived.");
                                            closeModals();
                                        } catch (error) {
                                            alert("Failed to acknowledge issue.");
                                        }
                                    }}
                                    style={{ flex: 1, padding: '0.85rem', borderRadius: '8px', border: 'none', backgroundColor: '#be123c', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                                    Acknowledge
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Technicians;
