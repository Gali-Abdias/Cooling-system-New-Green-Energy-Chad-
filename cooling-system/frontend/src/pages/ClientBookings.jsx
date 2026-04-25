import React, { useState } from 'react';
import { useServices } from '../context/ServiceContext';

const ClientBookings = () => {
    // Consume shared bookings data
    const { bookings, updateBooking } = useServices();
    const [isCancelling, setIsCancelling] = useState(null);

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'ACCEPTED': return 'bg-blue-100 text-blue-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleCancel = async (booking) => {
        if (window.confirm(`Are you sure you want to cancel the request for "${booking.serviceName}"?`)) {
            setIsCancelling(booking.id);
            try {
                await updateBooking({ ...booking, status: 'CANCELLED' });
            } catch (error) {
                alert('Could not cancel the request. Please try again later.');
            } finally {
                setIsCancelling(null);
            }
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>My Service History</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Track the status of your service requests and view past history.</p>
            </header>

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1.2rem' }}>Service</th>
                            <th style={{ padding: '1.2rem' }}>Date</th>
                            <th style={{ padding: '1.2rem' }}>Status</th>
                            <th style={{ padding: '1.2rem' }}>Price</th>
                            <th style={{ padding: '1.2rem' }}>Description</th>
                            <th style={{ padding: '1.2rem' }}>Notes</th>
                            <th style={{ padding: '1.2rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1.2rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{booking.serviceName}</td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-muted)' }}>{booking.date}</td>
                                <td style={{ padding: '1.2rem' }}>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}
                                        style={{
                                            padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '600',
                                            backgroundColor: booking.status === 'COMPLETED' ? '#dcfce7' :
                                                booking.status === 'ACCEPTED' ? '#dbeafe' :
                                                    booking.status === 'PENDING' ? '#fef9c3' : '#fee2e2',
                                            color: booking.status === 'COMPLETED' ? '#166534' :
                                                booking.status === 'ACCEPTED' ? '#1e40af' :
                                                    booking.status === 'PENDING' ? '#854d0e' : '#991b1b'
                                        }}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-main)', fontWeight: '500' }}>{booking.price}</td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-muted)', fontSize: '0.9rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={booking.description}>
                                    {booking.description || '-'}
                                </td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{booking.notes || '-'}</td>
                                <td style={{ padding: '1.2rem' }}>
                                    {booking.status === 'PENDING' && (
                                        <button
                                            onClick={() => handleCancel(booking)}
                                            disabled={isCancelling === booking.id}
                                            style={{
                                                padding: '0.4rem 0.8rem',
                                                backgroundColor: '#fee2e2',
                                                color: '#ef4444',
                                                border: '1px solid #fca5a5',
                                                borderRadius: '6px',
                                                fontSize: '0.8rem',
                                                fontWeight: '600',
                                                cursor: isCancelling === booking.id ? 'not-allowed' : 'pointer',
                                                opacity: isCancelling === booking.id ? 0.7 : 1,
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            {isCancelling === booking.id ? 'Cancelling...' : 'Cancel'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ClientBookings;
