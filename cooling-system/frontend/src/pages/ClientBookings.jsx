import React from 'react';
import { useServices } from '../context/ServiceContext';

const ClientBookings = () => {
    // Consume shared bookings data
    const { bookings } = useServices();

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'ACCEPTED': return 'bg-blue-100 text-blue-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem' }}>My Service History</h1>
                <p style={{ color: '#64748b' }}>Track the status of your service requests and view past history.</p>
            </header>

            <div className="card" style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f8fafc' }}>
                        <tr style={{ textAlign: 'left', color: '#64748b', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1.2rem' }}>Service</th>
                            <th style={{ padding: '1.2rem' }}>Date</th>
                            <th style={{ padding: '1.2rem' }}>Status</th>
                            <th style={{ padding: '1.2rem' }}>Price</th>
                            <th style={{ padding: '1.2rem' }}>Description</th>
                            <th style={{ padding: '1.2rem' }}>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '1.2rem', fontWeight: '600', color: '#334155' }}>{booking.serviceName}</td>
                                <td style={{ padding: '1.2rem', color: '#64748b' }}>{booking.date}</td>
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
                                <td style={{ padding: '1.2rem', color: '#334155', fontWeight: '500' }}>{booking.price}</td>
                                <td style={{ padding: '1.2rem', color: '#64748b', fontSize: '0.9rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={booking.description}>
                                    {booking.description || '-'}
                                </td>
                                <td style={{ padding: '1.2rem', color: '#94a3b8', fontSize: '0.9rem' }}>{booking.notes || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ClientBookings;
