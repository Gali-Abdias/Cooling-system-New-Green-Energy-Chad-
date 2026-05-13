import React, { useMemo, useState } from 'react';
import { useServices } from '../context/ServiceContext';
import api from '../services/api';

const TechnicianJob = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const { bookings, refreshInterventions, updateBooking } = useServices();
    const [selectedJob, setSelectedJob] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [isReporting, setIsReporting] = useState(false);
    const [issueText, setIssueText] = useState('');

    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const currentTechId = user.id ? Number(user.id) : null;

    // Filter jobs assigned to this technician OR available unassigned jobs
    const myJobs = useMemo(() => {
        return bookings.filter(b => 
            (Number(b.technicianId) === currentTechId || !b.technicianId) && 
            b.status !== 'COMPLETED' && b.status !== 'CANCELLED'
        );
    }, [bookings, currentTechId]);

    const currentJob = myJobs.length > 0 ? myJobs[0] : null;
    const upcomingJobs = myJobs.length > 1 ? myJobs.slice(1) : [];

    // Also include completed jobs for the history section
    const completedJobs = useMemo(() => {
        return bookings.filter(b =>
            Number(b.technicianId) === currentTechId && b.status === 'COMPLETED'
        ).slice(0, 5); // Show last 5 completed
    }, [bookings, currentTechId]);

    // Split upcoming jobs into assigned-to-me and unassigned
    const assignedUpcoming = upcomingJobs.filter(j => Number(j.technicianId) === currentTechId);
    const openUpcoming = upcomingJobs.filter(j => !j.technicianId);


    const handleViewDetails = (job) => {
        setSelectedJob(job);
    };

    const closeModal = () => {
        setSelectedJob(null);
        setIsReporting(false);
        setIssueText('');
    };

    const updateJobStatus = async (jobId, newStatus, additionalNote = '') => {
        setUpdating(true);
        try {
            const jobToUpdate = bookings.find(b => b.id === jobId);
            if (!jobToUpdate) {
                alert("Cannot update job: missing required data.");
                setUpdating(false);
                return;
            }

            const updated = {
                ...jobToUpdate,
                status: newStatus,
                technicianId: jobToUpdate.technicianId || currentTechId,
                description: additionalNote ? `${jobToUpdate.description}\n\n[ISSUE REPORTED]: ${additionalNote}` : jobToUpdate.description
            };

            await updateBooking(updated);
            
            if (selectedJob && selectedJob.id === jobId) {
                setSelectedJob(prev => ({
                    ...prev, 
                    status: newStatus, 
                    technicianId: updated.technicianId,
                    description: updated.description
                }));
            }
            
            if (newStatus === 'CANCELLED') {
                closeModal();
            }
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Warning: Could not update the status on the server. Please try again.");
        }
        setUpdating(false);
    };

    const handleReportIssue = async () => {
        if (!issueText.trim()) {
            alert("Please describe the issue.");
            return;
        }
        await updateJobStatus(selectedJob.id, 'CANCELLED', issueText);
    };



    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>

            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.25rem' }}>Current Assignment</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Manage your active tasks and schedule.</p>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

                {/* Left Column: Active Job */}
                <div style={{ flex: 2 }}>
                    {currentJob ? (
                        <div style={{
                            backgroundColor: 'var(--color-surface)',
                            padding: '2rem',
                            borderRadius: '16px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                            border: '1px solid var(--color-border)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <span style={{
                                    backgroundColor: '#dbeafe', color: '#1e40af',
                                    padding: '0.5rem 1rem', borderRadius: '20px',
                                    fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.05em'
                                }}>
                                    {currentJob.status}
                                </span>
                                <span style={{ color: 'var(--color-text-muted)', fontWeight: '500' }}>#{currentJob.id || 'JOB-123'}</span>
                            </div>

                            <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>{currentJob.serviceName}</h2>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                                <span>📍 {currentJob.address || 'Downtown Branch'}</span>
                                <span>📅 {currentJob.date}</span>
                                <span>📞 {currentJob.clientPhone || 'Not provided'}</span>
                            </div>

                            <div style={{ backgroundColor: 'var(--color-bg-app)', padding: '1.25rem', borderRadius: '8px', marginBottom: '2rem' }}>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Client Notes</h4>
                                <p style={{ margin: 0, color: 'var(--color-text-main)', lineHeight: '1.6' }}>{currentJob.notes || 'No notes provided by the client.'}</p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button
                                    onClick={() => handleViewDetails(currentJob)}
                                    style={{
                                        borderRadius: '8px', padding: '1rem',
                                        border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)',
                                        color: 'var(--color-text-muted)', fontWeight: '600', cursor: 'pointer',
                                        fontSize: '1rem'
                                    }}>
                                    View Full Details
                                </button>
                                {['PENDING', 'SCHEDULED', 'ACCEPTED'].includes(currentJob.status) ? (
                                    <button 
                                        disabled={updating}
                                        onClick={() => updateJobStatus(currentJob.id, 'IN_PROGRESS')}
                                        style={{
                                        borderRadius: '8px', padding: '1rem',
                                        backgroundColor: '#3b82f6', color: 'white',
                                        border: 'none', fontWeight: '600', cursor: updating ? 'not-allowed' : 'pointer',
                                        fontSize: '1rem', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.4)', opacity: updating ? 0.7 : 1
                                    }}>
                                        {updating ? 'Updating...' : (!currentJob.technicianId ? 'Claim & Start ▶' : 'Start Job ▶')}
                                    </button>
                                ) : (
                                    <button 
                                        disabled={updating}
                                        onClick={() => updateJobStatus(currentJob.id, 'COMPLETED')}
                                        style={{
                                        borderRadius: '8px', padding: '1rem',
                                        backgroundColor: '#10b981', color: 'white',
                                        border: 'none', fontWeight: '600', cursor: updating ? 'not-allowed' : 'pointer',
                                        fontSize: '1rem', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.4)', opacity: updating ? 0.7 : 1
                                    }}>
                                        {updating ? 'Updating...' : 'Complete Job ✓'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-surface)', borderRadius: '16px', border: '1px dashed var(--color-border)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>☕</div>
                            <h3 style={{ color: 'var(--color-text-muted)' }}>No Active Jobs</h3>
                            <p>You're all caught up! Check your schedule for upcoming work.</p>
                        </div>
                    )}
                </div>

                {/* Right Column: Job Queue */}
                <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1rem' }}>Job Queue</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                        {/* Assigned to me - pending */}
                        {assignedUpcoming.length > 0 && (
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#3b82f6', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6', display: 'inline-block' }} />
                                    My Assigned Jobs
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {assignedUpcoming.map(job => (
                                        <JobCard key={job.id} job={job} variant="assigned" onClick={() => handleViewDetails(job)} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Open / unassigned */}
                        {openUpcoming.length > 0 && (
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#9ca3af', display: 'inline-block' }} />
                                    Open to Claim
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {openUpcoming.map(job => (
                                        <JobCard key={job.id} job={job} variant="open" onClick={() => handleViewDetails(job)} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Completed history */}
                        {completedJobs.length > 0 && (
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#10b981', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                                    Completed
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {completedJobs.map(job => (
                                        <JobCard key={job.id} job={job} variant="completed" onClick={() => handleViewDetails(job)} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {assignedUpcoming.length === 0 && openUpcoming.length === 0 && completedJobs.length === 0 && (
                            <div style={{ padding: '1.5rem', backgroundColor: 'var(--color-border)', borderRadius: '12px', color: 'var(--color-text-muted)', textAlign: 'center', fontSize: '0.9rem' }}>
                                No jobs in queue.
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* Job Details Modal */}
            {selectedJob && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    padding: '1rem'
                }} onClick={closeModal}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: '16px',
                        maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto',
                        padding: '2rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                        position: 'relative'
                    }} onClick={e => e.stopPropagation()}>

                        {/* Close Button */}
                        <button
                            onClick={closeModal}
                            style={{
                                position: 'absolute', top: '1rem', right: '1rem',
                                background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-text-muted)'
                            }}
                        >
                            &times;
                        </button>

                        <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                            <span style={{
                                backgroundColor: '#dbeafe', color: '#1e40af',
                                padding: '0.25rem 0.75rem', borderRadius: '20px',
                                fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.05em'
                            }}>
                                {selectedJob.status}
                            </span>
                            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginTop: '0.5rem', marginBottom: '0.25rem' }}>
                                {selectedJob.serviceName}
                            </h2>
                            <div style={{ color: 'var(--color-text-muted)' }}>Reference ID: #{selectedJob.id}</div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>CLIENT</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{selectedJob.clientName || 'Unknown Client'}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>DATE</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{selectedJob.date}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>PHONE</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{selectedJob.clientPhone || 'Not provided'}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>EMAIL</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{selectedJob.clientEmail || 'Not provided'}</div>
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>ADDRESS</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{selectedJob.address || 'No address provided'}</div>
                            </div>
                        </div>

                        <div style={{ backgroundColor: 'var(--color-bg-app)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-text-main)', marginBottom: '1rem' }}>Description & Notes</h3>
                            <p style={{ margin: '0 0 1rem 0', color: 'var(--color-text-main)', lineHeight: '1.6' }}>
                                <strong>Description:</strong> {selectedJob.description || 'No detailed description available.'}
                            </p>
                            <p style={{ margin: 0, color: 'var(--color-text-main)', lineHeight: '1.6' }}>
                                <strong>Client Note:</strong> {selectedJob.notes || 'N/A'}
                            </p>
                        </div>

                        {isReporting ? (
                            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '2rem' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#ef4444', marginBottom: '0.75rem' }}>DESCRIBE THE ISSUE</label>
                                <textarea 
                                    value={issueText}
                                    onChange={(e) => setIssueText(e.target.value)}
                                    placeholder="Why can't this job be completed? (e.g., missing parts, client not home...)"
                                    style={{
                                        width: '100%', minHeight: '100px', padding: '0.75rem', borderRadius: '8px',
                                        border: '1px solid #fca5a5', backgroundColor: 'white', fontFamily: 'inherit',
                                        fontSize: '0.95rem', marginBottom: '1rem', outlineColor: '#ef4444',
                                        color: '#1f2937'
                                    }}
                                />
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button 
                                        disabled={updating}
                                        onClick={handleReportIssue}
                                        style={{
                                        flex: 1, padding: '0.85rem', borderRadius: '8px',
                                        backgroundColor: '#ef4444', color: 'white', border: 'none',
                                        fontWeight: 'bold', cursor: updating ? 'not-allowed' : 'pointer'
                                    }}>
                                        {updating ? 'Reporting...' : 'Submit Cancellation Report'}
                                    </button>
                                    <button 
                                        onClick={() => setIsReporting(false)}
                                        style={{
                                        flex: 1, padding: '0.85rem', borderRadius: '8px',
                                        backgroundColor: 'transparent', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)',
                                        fontWeight: 'bold', cursor: 'pointer'
                                    }}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                {['PENDING', 'SCHEDULED', 'ACCEPTED'].includes(selectedJob.status) ? (
                                    <button 
                                        disabled={updating}
                                        onClick={() => updateJobStatus(selectedJob.id, 'IN_PROGRESS')}
                                        style={{
                                        flex: 1, padding: '1rem', borderRadius: '8px',
                                        backgroundColor: '#3b82f6', color: 'white', border: 'none',
                                        fontWeight: 'bold', cursor: updating ? 'not-allowed' : 'pointer',
                                        opacity: updating ? 0.7 : 1
                                    }}>
                                        {updating ? 'Updating...' : (!selectedJob.technicianId ? 'Claim & Start' : 'Start Job')}
                                    </button>
                                ) : selectedJob.status !== 'COMPLETED' ? (
                                    <button 
                                        disabled={updating}
                                        onClick={() => updateJobStatus(selectedJob.id, 'COMPLETED')}
                                        style={{
                                        flex: 1, padding: '1rem', borderRadius: '8px',
                                        backgroundColor: '#10b981', color: 'white', border: 'none',
                                        fontWeight: 'bold', cursor: updating ? 'not-allowed' : 'pointer',
                                        opacity: updating ? 0.7 : 1
                                    }}>
                                        {updating ? 'Updating...' : 'Complete Job'}
                                    </button>
                                ) : null}
                                <button 
                                    onClick={() => setIsReporting(true)}
                                    style={{
                                    flex: 1, padding: '1rem', borderRadius: '8px',
                                    border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)',
                                    color: 'var(--color-text-muted)', fontWeight: 'bold', cursor: 'pointer'
                                }}>
                                    Report Issue
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const JobCard = ({ job, onClick, variant = 'open' }) => {
    const styleMap = {
        assigned: {
            border: '1px solid rgba(59,130,246,0.4)',
            dateColor: '#3b82f6',
            badge: { text: 'Assigned to Me', bg: '#dbeafe', color: '#1e40af' },
        },
        open: {
            border: '1px solid var(--color-border)',
            dateColor: '#9ca3af',
            badge: { text: 'Unassigned', bg: '#f3f4f6', color: '#6b7280' },
        },
        completed: {
            border: '1px solid rgba(16,185,129,0.3)',
            dateColor: '#10b981',
            badge: { text: '✓ Done', bg: '#dcfce7', color: '#166534' },
            dimmed: true,
        },
    };
    const s = styleMap[variant] || styleMap.open;
    return (
        <div onClick={onClick} style={{
            backgroundColor: 'var(--color-surface)',
            padding: '0.85rem 1rem',
            borderRadius: '12px',
            border: s.border,
            display: 'flex', alignItems: 'center', gap: '0.85rem',
            cursor: 'pointer', transition: 'background-color 0.2s',
            opacity: s.dimmed ? 0.7 : 1,
        }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-app)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}
        >
            <div style={{ fontWeight: 'bold', minWidth: '75px', fontSize: '0.82rem', color: s.dateColor }}>{job.date}</div>
            <div style={{ height: '28px', width: '2px', backgroundColor: 'var(--color-border)', flexShrink: 0 }}></div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        fontWeight: '600', color: s.dimmed ? 'var(--color-text-muted)' : 'var(--color-text-main)',
                        fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                    }}>{job.serviceName}</div>
                    <span style={{
                        fontSize: '0.65rem', backgroundColor: s.badge.bg, color: s.badge.color,
                        padding: '0.15rem 0.5rem', borderRadius: '99px', fontWeight: '700', whiteSpace: 'nowrap', flexShrink: 0
                    }}>{s.badge.text}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {job.address ? job.address.split(',')[0] : 'No address'}
                </div>
            </div>
        </div>
    );
};


export default TechnicianJob;
