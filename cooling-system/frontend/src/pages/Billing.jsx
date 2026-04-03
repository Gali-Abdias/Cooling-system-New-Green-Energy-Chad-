import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';

const Billing = () => {
    const { invoices } = useBilling();
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    const formatDate = (dateVal) => {
        if (!dateVal) return 'TBD';
        try { return new Date(dateVal).toLocaleDateString(); } catch { return 'TBD'; }
    };

    const formatAmount = (amount) => {
        const num = Number(amount);
        return isNaN(num) ? '$0.00' : `$${num.toFixed(2)}`;
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PAID': return { backgroundColor: '#d1e7dd', color: '#0f5132' };
            case 'UNPAID': return { backgroundColor: '#fee2e2', color: '#991b1b' };
            case 'ISSUED': return { backgroundColor: '#fff3cd', color: '#856404' };
            case 'CANCELLED': return { backgroundColor: '#f8d7da', color: '#842029' };
            default: return { backgroundColor: '#e9ecef', color: '#495057' };
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2>Billing & Invoices</h2>
            </div>

            <div className="card">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1rem' }}>ID</th>
                            <th style={{ padding: '1rem' }}>Client</th>
                            <th style={{ padding: '1rem' }}>Service</th>
                            <th style={{ padding: '1rem' }}>Date Issued</th>
                            <th style={{ padding: '1rem' }}>Due Date</th>
                            <th style={{ padding: '1rem' }}>Amount</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map(inv => (
                            <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>#{inv.id}</td>
                                <td style={{ padding: '1rem', fontWeight: '600' }}>{inv.client?.name}</td>
                                <td style={{ padding: '1rem' }}>{inv.serviceName}</td>
                                <td style={{ padding: '1rem' }}>{formatDate(inv.date)}</td>
                                <td style={{ padding: '1rem' }}>{formatDate(inv.dueDate)}</td>
                                <td style={{ padding: '1rem', fontWeight: '700' }}>{formatAmount(inv.amount)}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        ...getStatusStyle(inv.status)
                                    }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                                        onClick={() => setSelectedInvoice(inv)}
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {invoices.length === 0 && (
                            <tr>
                                <td colSpan="8" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-scnd)' }}>
                                    No invoices found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Invoice View Modal */}
            {selectedInvoice && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }} onClick={() => setSelectedInvoice(null)}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', padding: '2.5rem', borderRadius: '8px', width: '600px', maxWidth: '90%',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)', fontFamily: 'serif'
                    }} onClick={e => e.stopPropagation()}>

                        <div style={{ borderBottom: '2px solid #333', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '2rem', color: '#333' }}>INVOICE</h1>
                                <p style={{ margin: '0.5rem 0 0 0', color: '#666', fontFamily: 'sans-serif' }}>#{selectedInvoice.id}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h3 style={{ margin: 0, color: '#10b981', fontFamily: 'sans-serif' }}>New Green Energy Chad</h3>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: '#666', fontFamily: 'sans-serif' }}>123 Green Ave, Chad</p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', fontFamily: 'sans-serif' }}>
                            <div>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: '#999', fontSize: '0.8rem', textTransform: 'uppercase' }}>Bill To:</h4>
                                <strong style={{ fontSize: '1.1rem', display: 'block' }}>{selectedInvoice.client?.name}</strong>
                                <span style={{ color: '#666' }}>Client ID: {selectedInvoice.clientId || 'N/A'}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <span style={{ color: '#999', marginRight: '1rem' }}>Date Issued:</span>
                                    <strong>{formatDate(selectedInvoice.date)}</strong>
                                </div>
                                <div>
                                    <span style={{ color: '#999', marginRight: '1rem' }}>Due Date:</span>
                                    <strong>{formatDate(selectedInvoice.dueDate)}</strong>
                                </div>
                            </div>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem', fontFamily: 'sans-serif' }}>
                            <thead style={{ backgroundColor: '#f3f4f6' }}>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Description</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '1rem 0.75rem', borderBottom: '1px solid #eee' }}>
                                        {selectedInvoice.serviceName}
                                        {selectedInvoice.notes && (
                                            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>{selectedInvoice.notes}</div>
                                        )}
                                    </td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
                                        {formatAmount(selectedInvoice.amount)}
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold' }}>Total Due:</td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold', fontSize: '1.2rem', color: '#10b981' }}>
                                        {formatAmount(selectedInvoice.amount)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>

                        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'sans-serif' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.9rem', fontWeight: '600',
                                ...getStatusStyle(selectedInvoice.status)
                            }}>
                                Status: {selectedInvoice.status}
                            </span>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => setSelectedInvoice(null)}
                                    style={{ padding: '0.5rem 1.5rem', border: '1px solid #ddd', backgroundColor: 'var(--color-surface)', borderRadius: '6px', cursor: 'pointer' }}
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    style={{ padding: '0.5rem 1.5rem', border: 'none', backgroundColor: '#10b981', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                                >
                                    Print / Download PDF
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default Billing;
