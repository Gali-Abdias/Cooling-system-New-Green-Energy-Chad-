import React, { useState } from 'react';
import { useServices } from '../context/ServiceContext';
import { useLanguage } from '../context/LanguageContext';

const ManagerRequests = () => {
    const { bookings, updateBooking, deleteBooking, deleteInterventions } = useServices();
    const { t } = useLanguage();

    const [filterStatus, setFilterStatus] = useState('ALL');
    const [selectedIds, setSelectedIds] = useState([]);

    // Make sure bookings is an array before filtering
    const validBookings = Array.isArray(bookings) ? bookings : [];
    
    // Filter and Sort so PENDING is at the top
    const displayRequests = [...validBookings]
        .filter(req => filterStatus === 'ALL' || req.status === filterStatus)
        .sort((a, b) => {
            if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
            if (a.status !== 'PENDING' && b.status === 'PENDING') return 1;
            return new Date(b.date) - new Date(a.date);
        });

    const handleAccept = async (booking) => {
        if (window.confirm('Are you sure you want to accept this service request? The client will be notified.')) {
            try {
                // Optimistically update the UI to show changing status!
                booking.status = 'ACCEPTED'; 
                await updateBooking({ ...booking, status: 'ACCEPTED' });
                alert('Request Accepted Successfully!');
            } catch(e) {
                console.error(e);
                alert('ERROR! The backend rejected the update. Please check if you fully recompiled the backend java changes.\n\nBackend Error: ' + (e.response ? JSON.stringify(e.response.headers) : e.message));
            }
        }
    };

    const handleDecline = async (booking) => {
        if (window.confirm('Are you sure you want to decline this service request?')) {
            try {
                booking.status = 'CANCELLED';
                await updateBooking({ ...booking, status: 'CANCELLED' });
                alert('Request Declined Successfully.');
            } catch(e) {
                alert('Failed to decline request.');
            }
        }
    };

    const handleDelete = async (booking) => {
        if (window.confirm(`Are you sure you want to completely delete request #${booking.id}? This action cannot be undone.`)) {
            try {
                await deleteBooking(booking.id);
                // No need for alert, UI updates automatically
            } catch (error) {
                alert('Failed to delete request.');
            }
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected requests?`)) {
            try {
                await deleteInterventions(selectedIds);
                setSelectedIds([]);
                alert(`${selectedIds.length} requests deleted successfully.`);
            } catch (error) {
                alert('Failed to delete some requests.');
            }
        }
    };

    const toggleSelect = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === displayRequests.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(displayRequests.map(r => r.id));
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>
                        {t('manager_requests.title') || 'Incoming Service Requests'}
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                        {t('manager_requests.subtitle') || 'Review and accept service bookings requested by clients.'}
                    </p>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>Filter:</label>
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            color: 'var(--color-text-main)',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            outline: 'none',
                            minWidth: '150px'
                        }}
                    >
                        <option value="ALL">All Requests</option>
                        <option value="PENDING">Pending Only</option>
                        <option value="ACCEPTED">Accepted Only</option>
                        <option value="CANCELLED">Declined Only</option>
                    </select>
                </div>
            </div>

            {selectedIds.length > 0 && (
                <div style={{ 
                    marginBottom: '1rem', 
                    padding: '1rem', 
                    backgroundColor: 'rgba(239, 68, 68, 0.05)', 
                    border: '1px solid #fca5a5', 
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    animation: 'slideIn 0.3s ease'
                }}>
                    <span style={{ fontWeight: '600', color: '#b91c1c' }}>
                        {selectedIds.length} requests selected
                    </span>
                    <button 
                        onClick={handleBulkDelete}
                        style={{ 
                            padding: '0.5rem 1rem', 
                            backgroundColor: '#ef4444', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        Delete Selected
                    </button>
                </div>
            )}

            {/* No Tabs needed anymore, all listed together */}

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                            <th style={{ padding: '1rem 1.5rem', width: '40px' }}>
                                <input 
                                    type="checkbox" 
                                    checked={displayRequests.length > 0 && selectedIds.length === displayRequests.length}
                                    onChange={toggleSelectAll}
                                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                />
                            </th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.client') || 'Client'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.service') || 'Service'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.requested_date') || 'Requested Date'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.location') || 'Location'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.status') || 'Status'}</th>
                            <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('manager_requests.actions') || 'Actions'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayRequests.map(req => (
                            <tr key={req.id} style={{ 
                                borderBottom: '1px solid var(--color-border)', 
                                transition: 'background-color 0.2s',
                                backgroundColor: selectedIds.includes(req.id) ? 'rgba(59, 130, 246, 0.05)' : 'transparent'
                            }} onMouseOver={(e) => !selectedIds.includes(req.id) && (e.currentTarget.style.backgroundColor = 'var(--color-bg-app)')} onMouseOut={(e) => !selectedIds.includes(req.id) && (e.currentTarget.style.backgroundColor = 'transparent')}>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={selectedIds.includes(req.id)}
                                        onChange={() => toggleSelect(req.id)}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-main)', fontWeight: '600' }}>
                                    {req.clientName || 'Unknown'}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{req.serviceName}</div>
                                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>{req.description}</div>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{req.date}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{req.address}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.3rem 0.6rem',
                                        borderRadius: '6px',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        backgroundColor: req.status === 'PENDING' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                        color: req.status === 'PENDING' ? '#f59e0b' : '#10b981'
                                    }}>
                                        {req.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button 
                                            onClick={() => handleAccept(req)}
                                            disabled={req.status !== 'PENDING'}
                                            style={{ 
                                                padding: '0.4rem 0.8rem', 
                                                backgroundColor: req.status === 'PENDING' ? '#10b981' : '#9ca3af', 
                                                color: 'white', 
                                                border: 'none', 
                                                borderRadius: '6px', 
                                                cursor: req.status === 'PENDING' ? 'pointer' : 'not-allowed', 
                                                fontWeight: '600', 
                                                fontSize: '0.8rem', 
                                                transition: 'transform 0.1s',
                                                opacity: req.status === 'PENDING' ? 1 : 0.6
                                            }}
                                            onMouseDown={e => { if (req.status === 'PENDING') e.currentTarget.style.transform = 'scale(0.95)'; }}
                                            onMouseUp={e => { if (req.status === 'PENDING') e.currentTarget.style.transform = 'scale(1)'; }}
                                        >
                                            {t('manager_requests.btn_accept') || 'Accept Request'}
                                        </button>
                                        <button 
                                            onClick={() => handleDecline(req)}
                                            disabled={req.status !== 'PENDING'}
                                            style={{ 
                                                padding: '0.4rem 0.8rem', 
                                                backgroundColor: 'transparent', 
                                                color: req.status === 'PENDING' ? '#ef4444' : '#9ca3af', 
                                                border: `1px solid ${req.status === 'PENDING' ? '#ef4444' : '#9ca3af'}`, 
                                                borderRadius: '6px', 
                                                cursor: req.status === 'PENDING' ? 'pointer' : 'not-allowed', 
                                                fontWeight: '600', 
                                                fontSize: '0.8rem', 
                                                transition: 'transform 0.1s',
                                                opacity: req.status === 'PENDING' ? 1 : 0.6
                                            }}
                                            onMouseDown={e => { if (req.status === 'PENDING') e.currentTarget.style.transform = 'scale(0.95)'; }}
                                            onMouseUp={e => { if (req.status === 'PENDING') e.currentTarget.style.transform = 'scale(1)'; }}
                                        >
                                            {t('manager_requests.btn_decline') || 'Decline'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {displayRequests.length === 0 && (
                    <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1rem auto', opacity: 0.5 }}>
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        <p style={{ margin: 0, fontSize: '1.1rem' }}>
                            {t('manager_requests.no_history') || 'No requests found.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManagerRequests;
