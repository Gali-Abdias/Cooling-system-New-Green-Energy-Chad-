import React from 'react';
import { useBilling } from '../context/BillingContext';

const ClientBilling = () => {
    const { invoices, payInvoice } = useBilling();

    const formatDate = (dateVal) => {
        if (!dateVal) return 'TBD';
        try { return new Date(dateVal).toLocaleDateString(); } catch { return 'TBD'; }
    };

    const formatAmount = (amount) => {
        const num = Number(amount);
        return isNaN(num) ? '$0.00' : `$${num.toFixed(2)}`;
    };

    const handlePay = async (id) => {
        if (window.confirm('Confirm payment for this invoice?')) {
            await payInvoice(id);
            alert('Payment Successful!');
        }
    };

    const handleDownload = (id) => {
        alert(`Downloading invoice ${id} as PDF...`);
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem' }}>Billing & Invoices</h1>
                <p style={{ color: '#64748b' }}>Manage your payments and download past invoices.</p>
            </header>

            <div className="card" style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f8fafc' }}>
                        <tr style={{ textAlign: 'left', color: '#64748b', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1.2rem' }}>Invoice ID</th>
                            <th style={{ padding: '1.2rem' }}>Service</th>
                            <th style={{ padding: '1.2rem' }}>Date</th>
                            <th style={{ padding: '1.2rem' }}>Amount</th>
                            <th style={{ padding: '1.2rem' }}>Status</th>
                            <th style={{ padding: '1.2rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map(inv => (
                            <tr key={inv.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '1.2rem', fontWeight: '500', color: '#64748b', fontFamily: 'monospace' }}>#{inv.id}</td>
                                <td style={{ padding: '1.2rem', fontWeight: '600', color: '#334155' }}>{inv.serviceName}</td>
                                <td style={{ padding: '1.2rem', color: '#64748b' }}>{formatDate(inv.date)}</td>
                                <td style={{ padding: '1.2rem', color: '#1e293b', fontWeight: '700' }}>{formatAmount(inv.amount)}</td>
                                <td style={{ padding: '1.2rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '999px',
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        backgroundColor: inv.status === 'PAID' ? '#dcfce7' : '#fee2e2',
                                        color: inv.status === 'PAID' ? '#166534' : '#991b1b'
                                    }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                                    {(inv.status === 'UNPAID' || inv.status === 'ISSUED' || inv.status === 'DRAFT') ? (
                                        <button
                                            onClick={() => handlePay(inv.id)}
                                            className="btn-shine"
                                            style={{
                                                padding: '0.5rem 1rem',
                                                backgroundColor: '#10b981',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                                fontSize: '0.85rem'
                                            }}
                                        >
                                            Pay Now
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleDownload(inv.id)}
                                            style={{
                                                padding: '0.5rem 1rem',
                                                backgroundColor: '#f1f5f9',
                                                color: '#475569',
                                                border: '1px solid #cbd5e1',
                                                borderRadius: '6px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                                fontSize: '0.85rem'
                                            }}
                                        >
                                            Get Bill
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {invoices.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                                    No invoices yet. Book a service to generate an invoice.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ClientBilling;
