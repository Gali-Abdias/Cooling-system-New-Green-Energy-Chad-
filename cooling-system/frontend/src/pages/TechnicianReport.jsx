import React, { useMemo } from 'react';
import { useServices } from '../context/ServiceContext';

import logo from '../assets/logo.png';

const TechnicianReport = () => {
    const { bookings } = useServices();
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const currentTechId = user.id ? Number(user.id) : null;

    const [filter, setFilter] = React.useState('ALL'); // ALL, COMPLETED, ISSUE, PENDING
    const [startDate, setStartDate] = React.useState('');
    const [endDate, setEndDate] = React.useState('');

    const [showDownloadMenu, setShowDownloadMenu] = React.useState(false);

    const handleDownload = () => {
        setShowDownloadMenu(false);
        window.print();
    };

    const isWithinDateRange = (itemDate) => {
        if (!startDate && !endDate) return true;
        const d = new Date(itemDate);
        if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            if (d < start) return false;
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            if (d > end) return false;
        }
        return true;
    };

    // Filter jobs for this technician
    const completedJobs = useMemo(() => {
        return bookings.filter(b =>
            Number(b.technicianId) === currentTechId && b.status === 'COMPLETED' && isWithinDateRange(b.date)
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [bookings, currentTechId, startDate, endDate]);

    const activeIssues = useMemo(() => {
        return bookings.filter(b => 
            Number(b.technicianId) === currentTechId && b.description?.includes('[ISSUE REPORTED]') && isWithinDateRange(b.date)
        );
    }, [bookings, currentTechId, startDate, endDate]);

    const pendingJobs = useMemo(() => {
        return bookings.filter(b => 
            Number(b.technicianId) === currentTechId && 
            b.status !== 'COMPLETED' && b.status !== 'CANCELLED' && isWithinDateRange(b.date)
        );
    }, [bookings, currentTechId, startDate, endDate]);

    const filteredActivity = useMemo(() => {
        let base = bookings.filter(b => Number(b.technicianId) === currentTechId && isWithinDateRange(b.date));
        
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
    }, [bookings, currentTechId, filter, startDate, endDate]);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif", padding: '2rem' }}>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>My Performance Report</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Detailed summary of your field activities and service metrics.</p>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }} className="no-print">
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        {filter !== 'ALL' && (
                            <button 
                                onClick={() => setFilter('ALL')}
                                style={{
                                    padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)',
                                    fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem'
                                }}>
                                ← Reset View
                            </button>
                        )}
                        <div style={{ position: 'relative' }}>
                            <button 
                                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                                style={{
                                    padding: '0.6rem 1.5rem', borderRadius: '8px', border: 'none',
                                    backgroundColor: '#10b981', color: 'white',
                                    fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem',
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.4)'
                                }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                                Download Report
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: showDownloadMenu ? 'rotate(180deg)' : 'rotate(0)' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </button>
                            {showDownloadMenu && (
                                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '10px', boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: '280px', overflow: 'hidden' }}>
                                    <div style={{ padding: '1.25rem' }}>
                                        <button 
                                            onClick={() => { setStartDate(''); setEndDate(''); setTimeout(handleDownload, 100); }}
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-primary)', backgroundColor: 'transparent', color: 'var(--color-primary)', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                                            Download All Time
                                        </button>

                                        <div style={{ position: 'relative', textAlign: 'center', marginBottom: '1.25rem' }}>
                                            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)' }} />
                                            <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: 'var(--color-surface)', padding: '0 0.5rem', fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>OR CUSTOM RANGE</span>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', fontWeight: 'bold' }}>FROM</label>
                                                <input 
                                                    type="date" 
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem' }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem', fontWeight: 'bold' }}>TO</label>
                                                <input 
                                                    type="date" 
                                                    value={endDate}
                                                    onChange={(e) => setEndDate(e.target.value)}
                                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem' }}
                                                />
                                            </div>
                                        </div>

                                        <button 
                                            onClick={handleDownload}
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                        >
                                            Generate for Selected Range
                                        </button>
                                        
                                        { (startDate || endDate) && (
                                            <button 
                                                onClick={() => { setStartDate(''); setEndDate(''); }}
                                                style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem', border: 'none', background: 'transparent', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600' }}
                                            >
                                                Reset to All Time
                                            </button>
                                        ) }
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Print Only Header */}
            <div className="print-only" style={{ display: 'none', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #10b981', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '50px' }} />
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>TECHNICIAN PERFORMANCE REPORT</div>
                        <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                            {startDate && endDate ? `Period: ${startDate} to ${endDate}` : 'Full Activity History'}
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', color: '#6b7280', fontSize: '0.9rem', marginBottom: '2rem' }}>
                    <span>Date Issued: {new Date().toLocaleDateString()}</span>
                    <span>Total Jobs: {filteredActivity.length}</span>
                </div>
            </div>

            <style>{`
                .report-table th {
                    background-color: var(--color-bg-app);
                    color: var(--color-text-muted);
                    border: 1px solid var(--color-border);
                }
                .report-table td {
                    color: var(--color-text-main);
                    border: 1px solid var(--color-border);
                }
                
                @media print {
                    :root {
                        --color-bg-app: #ffffff !important;
                        --color-surface: #ffffff !important;
                        --color-text-main: #000000 !important;
                        --color-text-muted: #4b5563 !important;
                        --color-border: #e5e7eb !important;
                    }
                    body, html, .report-container { 
                        background: white !important; 
                        background-color: white !important;
                        color: black !important; 
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .no-print { display: none !important; }
                    .print-only { display: block !important; }
                    .report-container { box-shadow: none !important; border: none !important; padding: 0 !important; }
                    main { padding: 0 !important; margin: 0 !important; background: white !important; }
                    aside, nav, header:not(.print-only), .stat-cards { display: none !important; }
                    
                    .report-table { width: 100% !important; border-collapse: collapse !important; background-color: white !important; }
                    .report-table th, .report-table td { border: 1px solid #e5e7eb !important; }
                    .report-table th { background-color: #f8f9fa !important; color: #374151 !important; }
                    .report-table td { color: #4b5563 !important; background-color: white !important; }
                }
            `}</style>


            <div className="stat-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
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

            <div className="report-container" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '20px', border: '1px solid var(--color-border)', padding: '2rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', overflowX: 'auto' }}>
                <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>
                        {filter === 'ALL' ? 'Activity & Service Log' : `${filter.charAt(0) + filter.slice(1).toLowerCase()} Activity Log`}
                    </h2>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>
                        Total Records: {filteredActivity.length}
                    </div>
                </div>
                
                {filteredActivity.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <p>No {filter !== 'ALL' ? filter.toLowerCase() : ''} activity found.</p>
                    </div>
                ) : (
                    <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Job ID</th>
                                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Client Name</th>
                                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Service Name</th>
                                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredActivity.map(item => {
                                const isIssue = item.description?.includes('[ISSUE REPORTED]');
                                
                                let statusText = item.status;
                                let statusColor = '#1e40af';
                                let statusBg = '#dbeafe';
                                
                                if (isIssue) {
                                    statusText = 'ISSUE';
                                    statusColor = '#9b1c1c';
                                    statusBg = '#fce8e8';
                                } else if (item.status === 'COMPLETED') {
                                    statusColor = '#065f46';
                                    statusBg = '#dcfce7'; // green
                                } else if (item.status === 'CANCELLED') {
                                    statusColor = '#374151';
                                    statusBg = '#f3f4f6'; // grey
                                } else {
                                    // PENDING/ASSIGNED etc. match the "ISSUED" yellow color from the example
                                    statusColor = '#854d0e';
                                    statusBg = '#fef08a'; // yellow
                                }
                                
                                return (
                                    <tr key={item.id} style={{ transition: 'background-color 0.2s' }}>
                                        <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem' }}>#{item.id}</td>
                                        <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem' }}>{item.clientName}</td>
                                        <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem' }}>
                                            <div>{item.serviceName}</div>
                                        </td>
                                        <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem' }}>{item.date}</td>
                                        <td style={{ padding: '1.25rem 1rem' }}>
                                            <span style={{ 
                                                fontSize: '0.7rem', fontWeight: 'bold',
                                                color: statusColor, backgroundColor: statusBg,
                                                padding: '0.4rem 0.8rem', borderRadius: '12px', textTransform: 'uppercase',
                                                display: 'inline-block'
                                            }}>
                                                {statusText}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
                
                {/* Print Only Footer */}
                <div className="print-only" style={{ display: 'none', marginTop: '3rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.85rem', color: '#666' }}>
                            <strong>Report Generated by:</strong> {user.name || user.username || 'Technician'}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#999' }}>&copy; {new Date().getFullYear()} New Green Energy Chad</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TechnicianReport;
