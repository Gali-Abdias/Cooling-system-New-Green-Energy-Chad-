import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import { CreditCard, Smartphone, Landmark, Banknote, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const ClientBilling = () => {
    const { invoices, payInvoice } = useBilling();

    const [paymentModalData, setPaymentModalData] = useState(null);
    const [payMethod, setPayMethod] = useState('card');
    const [selBank, setSelBank] = useState('UBA');

    const formatDate = (dateVal) => {
        if (!dateVal) return 'TBD';
        try { return new Date(dateVal).toLocaleDateString(); } catch { return 'TBD'; }
    };

    const formatAmount = (amount) => {
        const num = Number(amount);
        return isNaN(num) ? '0 XAF' : `${num.toLocaleString()} XAF`;
    };

    const handlePayClick = (id) => {
        const inv = invoices.find(i => i.id === id);
        if (inv) setPaymentModalData(inv);
    };

    const confirmPayment = async () => {
        if (!paymentModalData) return;
        await payInvoice(paymentModalData.id);
        alert('Payment Successful!');
        setPaymentModalData(null);
    };

    const handleDownload = (id) => {
        const inv = invoices.find(i => i.id === id);
        if (!inv) return;

        const user = JSON.parse(localStorage.getItem('user')) || { fullName: 'Client' };
        const doc = new jsPDF();

        // Header Background
        doc.setFillColor(15, 23, 42); // slate-900 like
        doc.rect(0, 0, 210, 40, 'F');

        // Header Text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('New Green Energy Chad', 14, 20);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Cooling & Air-Conditioning Specialists', 14, 28);

        // Invoice Title
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('INVOICE', 14, 55);

        // Invoice Meta
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Invoice ID: #${inv.id}`, 14, 65);
        doc.text(`Date Issued: ${formatDate(inv.date)}`, 14, 71);
        doc.text(`Status: ${inv.status}`, 14, 77);

        // Client Info (Right Side)
        doc.text('BILLED TO:', 120, 65);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.text(user.fullName || 'Valued Client', 120, 71);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        if (user.email) doc.text(user.email, 120, 77);
        if (user.phone) doc.text(user.phone, 120, 83);
        if (user.address) doc.text(user.address, 120, 89);

        // Table
        autoTable(doc, {
            startY: 100,
            head: [['Description', 'Date', 'Amount']],
            body: [
                [inv.serviceName, formatDate(inv.date), formatAmount(inv.amount)]
            ],
            theme: 'grid',
            headStyles: { fillColor: [16, 185, 129] }, // emerald green
            bodyStyles: { textColor: 50 },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            margin: { top: 10 }
        });

        // Totals
        const finalY = doc.lastAutoTable.finalY || 110;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text('Total Due:', 140, finalY + 15);
        doc.setTextColor(16, 185, 129); // green
        doc.text(formatAmount(inv.amount), 170, finalY + 15);

        // Footer
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(148, 163, 184);
        doc.text('Thank you for choosing New Green Energy Chad!', 105, 280, null, null, 'center');

        // Sanitize name for filename
        const safeName = (user.fullName || 'Client').replace(/[\s\/\\]+/g, '_');
        doc.save(`Invoice_${inv.id}_${safeName}.pdf`);
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Billing & Invoices</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Manage your payments and download past invoices.</p>
            </header>

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', boxShadow: 'var(--shadow-md)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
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
                            <tr key={inv.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1.2rem', fontWeight: '500', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>#{inv.id}</td>
                                <td style={{ padding: '1.2rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{inv.serviceName}</td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-muted)' }}>{formatDate(inv.date)}</td>
                                <td style={{ padding: '1.2rem', color: 'var(--color-text-main)', fontWeight: '700' }}>{formatAmount(inv.amount)}</td>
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
                                            onClick={() => handlePayClick(inv.id)}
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
                                                backgroundColor: 'var(--color-border)',
                                                color: 'var(--color-text-muted)',
                                                border: '1px solid var(--color-border)',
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
                                <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No invoices yet. Book a service to generate an invoice.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Payment Modal */}
            {paymentModalData && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: '12px', padding: '2rem', width: '90%', maxWidth: '420px',
                        boxShadow: 'var(--shadow-lg)', position: 'relative'
                    }}>
                        <button onClick={() => setPaymentModalData(null)} style={{
                            position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)'
                        }}><X size={20} /></button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>
                            <Banknote size={24} color="#3b82f6" />
                            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>Pay Invoice #{paymentModalData.id}</h2>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Amount</label>
                            <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-bg-app)', border: '1px solid var(--color-border)', borderRadius: '8px', color: 'var(--color-text-main)', fontWeight: '500' }}>
                                {formatAmount(paymentModalData.amount)}
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Select Payment Method</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div onClick={() => setPayMethod('card')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '1rem', border: `2px solid ${payMethod === 'card' ? '#3b82f6' : 'var(--color-border)'}`, backgroundColor: payMethod === 'card' ? 'rgba(59, 130, 246, 0.05)' : 'transparent', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', color: 'var(--color-text-main)' }}>
                                    <CreditCard size={28} color={payMethod === 'card' ? '#3b82f6' : 'var(--color-text-muted)'} />
                                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Bank Card</span>
                                </div>
                                <div onClick={() => setPayMethod('mobile')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '1rem', border: `2px solid ${payMethod === 'mobile' ? '#3b82f6' : 'var(--color-border)'}`, backgroundColor: payMethod === 'mobile' ? 'rgba(59, 130, 246, 0.05)' : 'transparent', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', color: 'var(--color-text-main)' }}>
                                    <Smartphone size={28} color={payMethod === 'mobile' ? '#3b82f6' : 'var(--color-text-muted)'} />
                                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Mobile Money</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Select Bank/Provider</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                                {['UBA', 'Ecobank', 'Airtel'].map((b) => (
                                    <div key={b} onClick={() => setSelBank(b)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', padding: '0.75rem 0', border: `2px solid ${selBank === b ? '#3b82f6' : 'var(--color-border)'}`, backgroundColor: selBank === b ? 'rgba(59, 130, 246, 0.05)' : 'transparent', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', color: 'var(--color-text-main)' }}>
                                        <Landmark size={20} color={selBank === b ? '#3b82f6' : 'var(--color-text-muted)'} />
                                        <span style={{ fontSize: '0.75rem', fontWeight: '500', textAlign: 'center' }}>{b}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            {payMethod === 'card' ? (
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Card Details</label>
                                    <input type="text" placeholder="Cardholder Name" style={{ width: '100%', padding: '0.75rem', marginBottom: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none' }} />
                                    <input type="text" placeholder="Card Number (XXXX XXXX XXXX XXXX)" style={{ width: '100%', padding: '0.75rem', marginBottom: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none' }} />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                        <input type="text" placeholder="MM/YY" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none' }} />
                                        <input type="text" placeholder="CVV" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none' }} />
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Mobile Money Number</label>
                                    <input type="tel" placeholder="Enter phone number (e.g., +235 XXX XXXX)" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none' }} />
                                </div>
                            )}
                        </div>

                        <button onClick={confirmPayment} style={{ width: '100%', padding: '1rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            Proceed to Payment
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientBilling;
