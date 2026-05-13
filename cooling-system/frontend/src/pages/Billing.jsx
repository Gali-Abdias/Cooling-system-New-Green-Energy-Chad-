import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import logo from '../assets/logo.png';

const Billing = () => {
    const { invoices, clearInvoices, refreshInvoices } = useBilling();
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const user = JSON.parse(localStorage.getItem('user')) || {};

    const formatDate = (dateVal) => {
        if (!dateVal) return 'TBD';
        try { return new Date(dateVal).toLocaleDateString(); } catch { return 'TBD'; }
    };

    const formatAmount = (amount) => {
        const num = Number(amount);
        return isNaN(num) ? 'XAF 0' : `XAF ${num.toLocaleString()}`;
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PAID': return { backgroundColor: '#dcfce7', color: '#065f46' };
            case 'UNPAID': return { backgroundColor: '#fee2e2', color: '#991b1b' };
            case 'ISSUED': return { backgroundColor: '#fef08a', color: '#854d0e' };
            case 'CANCELLED': return { backgroundColor: '#f3f4f6', color: '#374151' };
            default: return { backgroundColor: '#e9ecef', color: '#495057' };
        }
    };

    const handleDownloadReport = () => {
        setShowDownloadMenu(false);
        window.print();
    };

    const filteredInvoices = invoices.filter(inv => {
        if (!startDate && !endDate) return true;
        const invDate = new Date(inv.date);
        if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            if (invDate < start) return false;
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            if (invDate > end) return false;
        }
        return true;
    });

    const totalFilteredAmount = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

    return (
        <div style={{ padding: '1rem' }}>
            <header className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>Billing & Financials</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Manage invoices and view financial performance.</p>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button 
                            onClick={clearInvoices}
                            style={{
                                padding: '0.6rem 1.2rem', borderRadius: '10px', border: '1px solid #ef4444',
                                backgroundColor: 'transparent', color: '#ef4444',
                                fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem',
                                transition: 'all 0.2s'
                            }}>
                            Clean Report
                        </button>
                        <button 
                            onClick={refreshInvoices}
                            style={{
                                padding: '0.6rem 1.2rem', borderRadius: '10px', border: '1px solid var(--color-border)',
                                backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)',
                                fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem',
                                transition: 'all 0.2s'
                            }}>
                            Refresh
                        </button>
                        <div style={{ position: 'relative' }}>
                            <button 
                                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                                style={{
                                    padding: '0.6rem 1.8rem', borderRadius: '10px', border: 'none',
                                    backgroundColor: '#10b981', color: 'white',
                                    fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95rem',
                                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                    transition: 'transform 0.1s'
                                }}
                            >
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
                                            onClick={() => { setStartDate(''); setEndDate(''); setTimeout(handleDownloadReport, 100); }}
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
                                            onClick={handleDownloadReport}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #333', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '70px', objectFit: 'contain' }} />
                    <div style={{ textAlign: 'right' }}>
                        <h2 style={{ margin: 0, color: '#1a5ac3', letterSpacing: '0.05em' }}>BILLING SUMMARY REPORT</h2>
                        <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.25rem' }}>
                            {startDate && endDate ? `Period: ${startDate} to ${endDate}` : 'All Records'}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#888' }}>Generated: {new Date().toLocaleString()}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase' }}>Organization</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>New Green Energy Chad</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase' }}>Total Gross Amount</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#10b981' }}>{formatAmount(totalFilteredAmount)}</div>
                    </div>
                </div>
            </div>

            <style>{`
                .report-table th {
                    background-color: var(--color-bg-app);
                    color: var(--color-text-muted);
                    border: 1px solid var(--color-border);
                    text-align: left;
                    padding: 1rem;
                }
                .report-table td {
                    color: var(--color-text-main);
                    border: 1px solid var(--color-border);
                    padding: 1rem;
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
                    aside, nav, header:not(.print-only) { display: none !important; }
                    
                    .report-table { width: 100% !important; border-collapse: collapse !important; background-color: white !important; }
                    .report-table th, .report-table td { border: 1px solid #e5e7eb !important; }
                    .report-table th { background-color: #f8f9fa !important; color: #374151 !important; }
                    .report-table td { color: #4b5563 !important; background-color: white !important; }
                    .report-table .actions-col { display: none !important; }
                }
            `}</style>

            <div className="report-container" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '20px', border: '1px solid var(--color-border)', padding: '2rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', overflowX: 'auto' }}>
                <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Client</th>
                            <th>Service</th>
                            <th>Date Issued</th>
                            <th>Due Date</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th className="actions-col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.map(inv => (
                            <tr key={inv.id}>
                                <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>#{inv.id}</td>
                                <td style={{ fontWeight: '600' }}>{inv.client?.name}</td>
                                <td>{inv.serviceName}</td>
                                <td>{formatDate(inv.date)}</td>
                                <td>{formatDate(inv.dueDate)}</td>
                                <td style={{ fontWeight: '700' }}>{formatAmount(inv.amount)}</td>
                                <td>
                                    <span style={{
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '12px',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        display: 'inline-block',
                                        ...getStatusStyle(inv.status)
                                    }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td className="actions-col">
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem', cursor: 'pointer', borderRadius: '6px' }}
                                        onClick={() => setSelectedInvoice(inv)}
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredInvoices.length === 0 && (
                            <tr>
                                <td colSpan="8" style={{ padding: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No billing records found in current period.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Print Only Footer */}
                <div className="print-only" style={{ display: 'none', marginTop: '3rem', textAlign: 'right', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                    <div style={{ marginTop: '3rem', paddingTop: '1rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.85rem', color: '#666' }}>
                            <strong>Generated by:</strong> {user.name || user.username || 'System Administrator'}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#999' }}>&copy; {new Date().getFullYear()} New Green Energy Chad</div>
                    </div>
                </div>
            </div>

            {/* Invoice View Modal */}
            {selectedInvoice && (
                <div className="no-print" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }} onClick={() => setSelectedInvoice(null)}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', padding: '2.5rem', borderRadius: '12px', width: '600px', maxWidth: '90%',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)', color: 'var(--color-text-main)'
                    }} onClick={e => e.stopPropagation()}>

                        <div style={{ borderBottom: '2px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '2rem' }}>INVOICE</h1>
                                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--color-text-muted)' }}>#{selectedInvoice.id}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h3 style={{ margin: 0, color: '#10b981' }}>New Green Energy</h3>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Bill To:</h4>
                                <strong style={{ fontSize: '1.1rem', display: 'block' }}>{selectedInvoice.client?.name}</strong>
                                <span style={{ color: 'var(--color-text-muted)' }}>Client ID: {selectedInvoice.clientId || 'N/A'}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <span style={{ color: 'var(--color-text-muted)', marginRight: '1rem' }}>Date Issued:</span>
                                    <strong>{formatDate(selectedInvoice.date)}</strong>
                                </div>
                                <div>
                                    <span style={{ color: 'var(--color-text-muted)', marginRight: '1rem' }}>Due Date:</span>
                                    <strong>{formatDate(selectedInvoice.dueDate)}</strong>
                                </div>
                            </div>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
                            <thead style={{ backgroundColor: 'rgba(0,0,0,0.05)' }}>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Description</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '1rem 0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                                        {selectedInvoice.serviceName}
                                    </td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', borderBottom: '1px solid var(--color-border)', fontWeight: 'bold' }}>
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

                        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.9rem', fontWeight: '600',
                                ...getStatusStyle(selectedInvoice.status)
                            }}>
                                Status: {selectedInvoice.status}
                            </span>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => setSelectedInvoice(null)}
                                    style={{ padding: '0.5rem 1.5rem', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', borderRadius: '6px', cursor: 'pointer', color: 'var(--color-text-main)' }}
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    style={{ padding: '0.5rem 1.5rem', border: 'none', backgroundColor: '#10b981', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                                >
                                    Download PDF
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
