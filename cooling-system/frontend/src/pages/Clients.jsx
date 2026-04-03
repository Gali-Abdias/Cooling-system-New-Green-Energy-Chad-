import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useServices } from '../context/ServiceContext'; // Import context
import { useBilling } from '../context/BillingContext';

const Clients = () => {
    const { bookings } = useServices(); // Access real bookings
    const { invoices } = useBilling(); // Access real billing info
    const [clients, setClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const response = await api.get('/users');
            // Filter only users with role 'CLIENT'
            const clientUsers = response.data.filter(user => user.role === 'CLIENT');
            setClients(clientUsers);
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const handleViewDetails = (client) => {
        // Filter real bookings for this client
        // matching by name as we don't have a reliable shared ID in the current mock data structure
        const clientBookings = bookings.filter(b =>
            b.clientName === (client.fullName || client.username) ||
            b.clientName === client.username
        );

        // Map real invoices for this specific client from BillingContext
        const clientPayments = invoices.filter(inv =>
            inv.client?.id === client.id ||
            inv.clientName === (client.fullName || client.username) ||
            inv.clientName === client.username
        );

        setSelectedClient({ ...client, services: clientBookings, payments: clientPayments });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedClient(null);
    };

    return (
        <div style={{ padding: '2rem', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>Client Management</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>View registered clients and their details.</p>
                </div>
            </div>

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1rem' }}>Name / Company</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>Contact Info</th>
                            <th style={{ padding: '1rem' }}>Address</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map(client => (
                            <tr key={client.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>
                                    {client.fullName || client.username}
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>@{client.username}</div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        backgroundColor: '#dbeafe',
                                        color: '#1e40af'
                                    }}>
                                        REGISTERED USER
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ color: 'var(--color-text-muted)' }}>{client.email}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{client.client?.phone || client.phone || '-'}</div>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>
                                    {client.client?.address || client.address || '-'}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <button
                                        onClick={() => handleViewDetails(client)}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            borderRadius: '6px',
                                            border: '1px solid var(--color-border)',
                                            backgroundColor: 'var(--color-surface)',
                                            color: 'var(--color-text-muted)',
                                            cursor: 'pointer',
                                            fontSize: '0.85rem',
                                            fontWeight: '500',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-border)'}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                    >
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {clients.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No clients found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Client Details Modal */}
            {showModal && selectedClient && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }} onClick={closeModal}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: '12px', width: '900px', maxWidth: '95%',
                        maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                    }} onClick={e => e.stopPropagation()}>

                        {/* Modal Header */}
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--color-text-main)' }}>{selectedClient.fullName || selectedClient.username}</h3>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-text-muted)' }}>&times;</button>
                        </div>

                        <div style={{ padding: '2rem' }}>
                            {/* Section 1: Profile Info */}
                            <div style={{ marginBottom: '2rem' }}>
                                <h4 style={{ fontSize: '1.1rem', color: 'var(--color-text-main)', marginBottom: '1rem', borderBottom: '2px solid var(--color-border)', paddingBottom: '0.5rem' }}>Profile Information</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 1fr)', gap: '1.5rem' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Email</label>
                                        <div style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{selectedClient.email}</div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Phone</label>
                                        <div style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{selectedClient.client?.phone || selectedClient.phone || 'N/A'}</div>
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Address</label>
                                        <div style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{selectedClient.client?.address || selectedClient.address || '-'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Service History */}
                            <div style={{ marginBottom: '2rem' }}>
                                <h4 style={{ fontSize: '1.1rem', color: 'var(--color-text-main)', marginBottom: '1rem', borderBottom: '2px solid var(--color-border)', paddingBottom: '0.5rem' }}>Service History / Requests</h4>
                                {selectedClient.services.length > 0 ? (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                        <thead>
                                            <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>
                                                <th style={{ padding: '0.75rem 0.5rem 0.75rem 0' }}>Service</th>
                                                <th style={{ padding: '0.75rem 0.5rem' }}>Date</th>
                                                <th style={{ padding: '0.75rem 0.5rem' }}>Address</th>
                                                <th style={{ padding: '0.75rem 0.5rem' }}>Description</th>
                                                <th style={{ padding: '0.75rem 0' }}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedClient.services.map(service => (
                                                <tr key={service.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                    <td style={{ padding: '0.75rem 0.5rem 0.75rem 0', fontWeight: '500', color: 'var(--color-text-main)' }}>
                                                        {service.serviceName || service.name}
                                                    </td>
                                                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{service.date}</td>
                                                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{service.address || '-'}</td>
                                                    <td style={{ padding: '0.75rem 0.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', maxWidth: '200px' }}>{service.description || '-'}</td>
                                                    <td style={{ padding: '0.75rem 0' }}>
                                                        <span style={{
                                                            padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600',
                                                            backgroundColor: service.status === 'COMPLETED' ? '#dcfce7' : service.status === 'PENDING' ? '#fef9c3' : '#dbeafe',
                                                            color: service.status === 'COMPLETED' ? '#166534' : service.status === 'PENDING' ? '#854d0e' : '#1e40af'
                                                        }}>
                                                            {service.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '1rem 0' }}>No service history found.</div>
                                )}
                            </div>

                            {/* Section 3: Payment History */}
                            <div>
                                <h4 style={{ fontSize: '1.1rem', color: 'var(--color-text-main)', marginBottom: '1rem', borderBottom: '2px solid var(--color-border)', paddingBottom: '0.5rem' }}>Payment History</h4>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>
                                            <th style={{ padding: '0.75rem 0' }}>Invoice #</th>
                                            <th style={{ padding: '0.75rem 0' }}>Date</th>
                                            <th style={{ padding: '0.75rem 0' }}>Amount</th>
                                            <th style={{ padding: '0.75rem 0' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedClient.payments.length > 0 ? selectedClient.payments.map(payment => (
                                            <tr key={payment.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                <td style={{ padding: '0.75rem 0', fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{payment.id}</td>
                                                <td style={{ padding: '0.75rem 0', color: 'var(--color-text-muted)' }}>{payment.date || payment.issueDate || '-'}</td>
                                                <td style={{ padding: '0.75rem 0', fontWeight: '600', color: 'var(--color-text-main)' }}>XAF {parseFloat(payment.amount || 0).toFixed(2)}</td>
                                                <td style={{ padding: '0.75rem 0' }}>
                                                    <span style={{
                                                        padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600',
                                                        backgroundColor: payment.status === 'PAID' ? '#dcfce7' : '#fee2e2',
                                                        color: payment.status === 'PAID' ? '#166534' : '#991b1b'
                                                    }}>
                                                        {payment.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="4" style={{ padding: '1rem 0', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>No payment history found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button
                                onClick={closeModal}
                                style={{
                                    padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-surface)', color: 'var(--color-text-muted)', cursor: 'pointer', fontWeight: '600'
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Clients;
