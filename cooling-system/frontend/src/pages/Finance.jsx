import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';

const Finance = () => {
    const { invoices } = useBilling();
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    // Calculate totals
    const totalRevenue = invoices.reduce((acc, inv) => acc + inv.amount, 0);
    const paidRevenue = invoices.filter(inv => inv.status === 'PAID').reduce((acc, inv) => acc + inv.amount, 0);
    const pendingRevenue = invoices.filter(inv => inv.status !== 'PAID').reduce((acc, inv) => acc + inv.amount, 0);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2>Finance & Revenue</h2>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--text-scnd)', fontSize: '0.9rem' }}>Total Revenue</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>${totalRevenue.toFixed(2)}</span>
                </div>
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--text-scnd)', fontSize: '0.9rem' }}>Collected (Paid)</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#16a34a' }}>${paidRevenue.toFixed(2)}</span>
                </div>
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--text-scnd)', fontSize: '0.9rem' }}>Pending (Unpaid)</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#ea580c' }}>${pendingRevenue.toFixed(2)}</span>
                </div>
            </div>

            <div className="card">
                <h3 style={{ padding: '1rem', borderBottom: '1px solid var(--border)', margin: 0 }}>All Invoices</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1rem' }}>Client</th>
                            <th style={{ padding: '1rem' }}>Service</th>
                            <th style={{ padding: '1rem' }}>Date Issued</th>
                            <th style={{ padding: '1rem' }}>Amount</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map(inv => (
                            <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem' }}>{inv.client?.name}</td>
                                <td style={{ padding: '1rem' }}>{inv.serviceName}</td>
                                <td style={{ padding: '1rem' }}>{new Date(inv.date).toLocaleDateString()}</td>
                                <td style={{ padding: '1rem' }}>${inv.amount.toFixed(2)}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.8rem',
                                        backgroundColor: inv.status === 'PAID' ? '#d1e7dd' : inv.status === 'ISSUED' ? '#fff3cd' : '#e9ecef',
                                        color: inv.status === 'PAID' ? '#0f5132' : inv.status === 'ISSUED' ? '#856404' : '#495057'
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
                    </tbody>
                </table>
            </div>

            {/* Invoice View Modal - Reused from Billing.jsx */}
            {selectedInvoice && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }} onClick={() => setSelectedInvoice(null)}>
                    <div style={{
                        backgroundColor: 'white', padding: '2.5rem', borderRadius: '8px', width: '600px', maxWidth: '90%',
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
                                    <strong>{new Date(selectedInvoice.date).toLocaleDateString()}</strong>
                                </div>
                                <div>
                                    <span style={{ color: '#999', marginRight: '1rem' }}>Due Date:</span>
                                    <strong>{new Date(selectedInvoice.dueDate).toLocaleDateString()}</strong>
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
                                        <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>Service performed by technician</div>
                                    </td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
                                        ${selectedInvoice.amount.toFixed(2)}
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold' }}>Total Due:</td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold', fontSize: '1.2rem', color: '#10b981' }}>
                                        ${selectedInvoice.amount.toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>

                        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'sans-serif' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.9rem', fontWeight: '600',
                                backgroundColor: selectedInvoice.status === 'PAID' ? '#dcfce7' : '#fee2e2',
                                color: selectedInvoice.status === 'PAID' ? '#166534' : '#991b1b'
                            }}>
                                Status: {selectedInvoice.status}
                            </span>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => setSelectedInvoice(null)}
                                    style={{ padding: '0.5rem 1.5rem', border: '1px solid #ddd', backgroundColor: 'white', borderRadius: '6px', cursor: 'pointer' }}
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

export default Finance;
