import React, { useState, useMemo } from 'react';
import { useBilling } from '../context/BillingContext';
import { useLanguage } from '../context/LanguageContext';
import logoImg from '../assets/logo.png';

const Finance = () => {
    const { invoices, deleteInvoice, refreshInvoices } = useBilling();
    const { t, language } = useLanguage();
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Calculate totals for the main page
    const totalRevenue = invoices.reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);
    const paidRevenue = invoices.filter(inv => inv.status === 'PAID').reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);
    const pendingRevenue = invoices.filter(inv => inv.status !== 'PAID').reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);

    const getMonthYear = (dateStr) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return null;
        return d.toISOString().substring(0, 7); // YYYY-MM
    };

    const uniquePeriods = useMemo(() => {
        const periodsSet = new Set();
        invoices.forEach(i => {
           const ym = getMonthYear(i.date);
           if (ym) periodsSet.add(ym);
        });
        return Array.from(periodsSet).sort().reverse().map(ym => {
            const [year, month] = ym.split('-');
            const d = new Date(year, parseInt(month)-1, 1);
            const localeStr = language === 'fr' ? 'fr-FR' : 'en-US';
            return { val: ym, label: d.toLocaleDateString(localeStr, { month: 'long', year: 'numeric' }) };
        });
    }, [invoices, language]);

    const getFilteredInvoices = () => {
        let filtered = invoices;
        
        // Filter by period
        if (selectedPeriod === 'custom') {
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                filtered = filtered.filter(i => new Date(i.date) >= start);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filtered = filtered.filter(i => new Date(i.date) <= end);
            }
        } else if (selectedPeriod !== 'all') {
            filtered = filtered.filter(i => getMonthYear(i.date) === selectedPeriod);
        }
        
        // Filter by status
        if (statusFilter === 'PAID') {
            filtered = filtered.filter(i => i.status === 'PAID');
        } else if (statusFilter === 'PENDING') {
            filtered = filtered.filter(i => i.status !== 'PAID');
        }
        
        return filtered;
    };

    const filteredInvoicesList = getFilteredInvoices();

    const handleDownloadExcel = () => {
        setShowDownloadMenu(false);
        const filteredData = getFilteredInvoices();
        
        const fTotal = filteredData.reduce((acc, inv) => acc + inv.amount, 0);
        const fPaid = filteredData.filter(inv => inv.status === 'PAID').reduce((acc, inv) => acc + inv.amount, 0);
        const fPending = filteredData.filter(inv => inv.status !== 'PAID').reduce((acc, inv) => acc + inv.amount, 0);

        const headers = ['Invoice ID', 'Client Name', 'Service Name', 'Date Issued', 'Due Date', 'Amount', 'Status'];
        const rows = filteredData.map(inv => [
            inv.id || '',
            `"${inv.client?.name || ''}"`,
            `"${inv.serviceName || ''}"`,
            inv.date ? new Date(inv.date).toLocaleDateString() : '',
            inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '',
            inv.amount ? inv.amount.toFixed(2) : '0.00',
            inv.status || ''
        ]);
        
        const summaryRows = [
            [],
            ['Summary'],
            ['Total Revenue', '', '', '', '', fTotal.toFixed(2)],
            ['Collected (Paid)', '', '', '', '', fPaid.toFixed(2)],
            ['Pending (Unpaid)', '', '', '', '', fPending.toFixed(2)]
        ];

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(',')),
            ...summaryRows.map(row => row.join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        
        let reportName = selectedPeriod === 'all' ? 'All_Time' : selectedPeriod;
        if (selectedPeriod === 'custom') reportName = `${startDate}_to_${endDate}`;
        
        link.setAttribute('download', `finance_report_${reportName}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadPDF = () => {
        setShowDownloadMenu(false);
        const filteredData = getFilteredInvoices();
        
        const fTotal = filteredData.reduce((acc, inv) => acc + inv.amount, 0);
        const fPaid = filteredData.filter(inv => inv.status === 'PAID').reduce((acc, inv) => acc + inv.amount, 0);
        const fPending = filteredData.filter(inv => inv.status !== 'PAID').reduce((acc, inv) => acc + inv.amount, 0);

        const printWindow = window.open('', '_blank');
        const logoUrl = window.location.origin + logoImg;
        
        let reportSubtitle = selectedPeriod === 'all' ? 'All Time' : selectedPeriod;
        if (selectedPeriod === 'custom') {
            reportSubtitle = `From ${startDate || 'Start'} to ${endDate || 'End'}`;
        } else if (selectedPeriod !== 'all') {
            reportSubtitle = uniquePeriods.find(p => p.val === selectedPeriod)?.label || reportSubtitle;
        }

        const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');
        const generatorName = loggedInUser.name || loggedInUser.username || 'System Administrator';

        const htmlContent = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Finance Report - New Green Energy Chad</title>
                    <style>
                        @page { margin: 15mm; }
                        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1f2937; line-height: 1.5; font-size: 13px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
                        .logo-container { width: 180px; }
                        .logo-container img { width: 100%; height: auto; }
                        .company-details { text-align: right; color: #4b5563; font-size: 13px; line-height: 1.4; }
                        .company-name { font-size: 22px; font-weight: 800; color: #10b981; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px; }
                        .report-title-section { text-align: center; margin-bottom: 35px; }
                        .report-title { font-size: 26px; font-weight: 800; color: #111827; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 5px 0; }
                        .report-subtitle { font-size: 16px; font-weight: 600; color: #4b5563; margin: 0 0 10px 0; }
                        .report-meta { display: flex; justify-content: center; gap: 30px; color: #6b7280; font-size: 14px; font-weight: 500; }
                        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
                        th, td { border: 1px solid #e5e7eb; padding: 14px 16px; text-align: left; }
                        th { background-color: #f3f4f6; font-weight: 700; color: #374151; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }
                        tr:nth-child(even) { background-color: #f9fafb; border-bottom: 1px solid #e5e7eb; }
                        .status-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-align: center; }
                        .summary-container { display: flex; justify-content: flex-end; margin-top: 30px; page-break-inside: avoid; }
                        .summary { width: 340px; background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
                        .summary-row { display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 15px; color: #4b5563; }
                        .summary-row:last-child { margin-bottom: 0; padding-top: 16px; border-top: 2px solid #e5e7eb; font-weight: 800; font-size: 18px; color: #111827; }
                        .text-green { color: #16a34a; font-weight: 700; }
                        .text-orange { color: #ea580c; font-weight: 700; }
                        .footer { margin-top: 50px; text-align: center; color: #9ca3af; font-size: 11px; border-top: 1px solid #e5e7eb; padding-top: 20px; page-break-inside: avoid; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="logo-container">
                            <img src="${logoUrl}" alt="New Green Energy Chad" onerror="this.style.display='none'" />
                        </div>
                        <div class="company-details">
                            <div class="company-name">New Green Energy Chad</div>
                            <div>123 Green Avenue</div>
                            <div>N'Djamena, Chad</div>
                            <div>finance@newgreenenergy.td</div>
                        </div>
                    </div>

                    <div class="report-title-section">
                        <h1 class="report-title">Financial & Revenue Report</h1>
                        <h2 class="report-subtitle">Period: ${reportSubtitle}</h2>
                        <div class="report-meta">
                            <span>Date: ${new Date().toLocaleString()}</span>
                            <span>Total Invoices: ${filteredData.length}</span>
                        </div>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Client Name</th>
                                <th>Service Name</th>
                                <th>Date Issued</th>
                                <th>Status</th>
                                <th style="text-align: right;">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredData.map(inv => {
                                const statusColor = inv.status === 'PAID' ? 'background-color: #dcfce7; color: #166534;' : (inv.status === 'ISSUED' ? 'background-color: #fef9c3; color: #854d0e;' : 'background-color: #f3f4f6; color: #374151;');
                                return `
                                <tr>
                                    <td style="font-weight: 600; color: #4b5563;">#${inv.id || ''}</td>
                                    <td style="font-weight: 500;">${inv.client?.name || ''}</td>
                                    <td>${inv.serviceName || ''}</td>
                                    <td>${inv.date ? new Date(inv.date).toLocaleDateString() : ''}</td>
                                    <td><span class="status-badge" style="${statusColor}">${inv.status || ''}</span></td>
                                    <td style="text-align: right; font-weight: 600;">XAF ${inv.amount ? inv.amount.toFixed(2) : '0.00'}</td>
                                </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>

                    <div class="summary-container">
                        <div class="summary">
                            <div class="summary-row text-green">
                                <span>Collected (Paid)</span>
                                <span>XAF ${fPaid.toFixed(2)}</span>
                            </div>
                            <div class="summary-row text-orange">
                                <span>Pending (Unpaid)</span>
                                <span>XAF ${fPending.toFixed(2)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Total Gross Revenue</span>
                                <span>XAF ${fTotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="footer">
                        <div style="font-weight: 600; margin-bottom: 5px; color: #4b5563;">Generated by: ${generatorName}</div>
                        &copy; ${new Date().getFullYear()} New Green Energy Chad. This document is strictly confidential and generated for internal use only.
                    </div>
                </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        // Timeout to allow image assets to load fully before invoking the print dialogue
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 500);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h2 style={{ margin: 0, color: 'var(--color-text-main)' }}>{t('finance_page.title') || 'Finance & Revenue'}</h2>
                    <button 
                        onClick={refreshInvoices}
                        style={{ padding: '0.4rem 0.8rem', cursor: 'pointer', background: 'var(--color-bg-app)', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'var(--color-text-main)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                        Refresh
                    </button>
                </div>
                <div style={{ position: 'relative' }}>
                    <button 
                        onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        {t('finance_page.download_report') || 'Download Report'}
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '2px', transform: showDownloadMenu ? 'rotate(180deg)' : 'rotate(0)' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    {showDownloadMenu && (
                        <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '6px', boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: '260px', overflow: 'hidden' }}>
                            
                            <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)' }}>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '800', color: 'var(--color-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Filter Period</label>
                                <select 
                                    value={selectedPeriod}
                                    onChange={(e) => setSelectedPeriod(e.target.value)}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)', fontSize: '0.85rem', marginBottom: '0.75rem' }}
                                >
                                    <option value="all">{t('finance_page.download_all_time') || 'All Time'}</option>
                                    <option value="custom">Custom Date Range</option>
                                    <optgroup label="Months">
                                        {uniquePeriods.map(p => (
                                            <option key={p.val} value={p.val}>{p.label}</option>
                                        ))}
                                    </optgroup>
                                </select>

                                {selectedPeriod === 'custom' && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '6px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.2rem' }}>FROM</label>
                                            <input 
                                                type="date" 
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                style={{ width: '100%', padding: '0.4rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.2rem' }}>TO</label>
                                            <input 
                                                type="date" 
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                style={{ width: '100%', padding: '0.4rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: 'var(--color-surface)', color: 'var(--color-text-main)' }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div 
                                onClick={handleDownloadExcel}
                                style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--color-border)', fontSize: '0.9rem', color: 'var(--color-text-main)' }}
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-app)'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" color="#10b981"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="16" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                {t('finance_page.excel') || 'Excel (CSV)'}
                            </div>
                            <div 
                                onClick={handleDownloadPDF}
                                style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-main)' }}
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-app)'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" color="#ef4444"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M9 15v-6"></path><path d="M12 15v-6"></path><path d="M15 15v-6"></path></svg>
                                {t('finance_page.pdf') || 'PDF Document'}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Cards - Now Interactive */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div 
                    onClick={() => setStatusFilter('all')}
                    className="card" 
                    style={{ 
                        padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', 
                        backgroundColor: 'var(--color-surface)', borderColor: statusFilter === 'all' ? 'var(--color-primary)' : 'var(--color-border)', 
                        borderWidth: statusFilter === 'all' ? '2px' : '1px',
                        boxShadow: statusFilter === 'all' ? '0 0 15px rgba(26, 90, 195, 0.2)' : 'var(--shadow-sm)', 
                        borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s',
                        transform: statusFilter === 'all' ? 'translateY(-3px)' : 'none'
                    }}
                >
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>{t('finance_page.total_revenue') || 'Total Revenue'}</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)' }}>XAF {totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div 
                    onClick={() => setStatusFilter('PAID')}
                    className="card" 
                    style={{ 
                        padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', 
                        backgroundColor: 'var(--color-surface)', borderColor: statusFilter === 'PAID' ? '#16a34a' : 'var(--color-border)', 
                        borderWidth: statusFilter === 'PAID' ? '2px' : '1px',
                        boxShadow: statusFilter === 'PAID' ? '0 0 15px rgba(22, 163, 74, 0.2)' : 'var(--shadow-sm)', 
                        borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s',
                        transform: statusFilter === 'PAID' ? 'translateY(-3px)' : 'none'
                    }}
                >
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>{t('finance_page.collected') || 'Collected (Paid)'}</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#16a34a' }}>XAF {paidRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div 
                    onClick={() => setStatusFilter('PENDING')}
                    className="card" 
                    style={{ 
                        padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', 
                        backgroundColor: 'var(--color-surface)', borderColor: statusFilter === 'PENDING' ? '#ea580c' : 'var(--color-border)', 
                        borderWidth: statusFilter === 'PENDING' ? '2px' : '1px',
                        boxShadow: statusFilter === 'PENDING' ? '0 0 15px rgba(234, 88, 12, 0.2)' : 'var(--shadow-sm)', 
                        borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s',
                        transform: statusFilter === 'PENDING' ? 'translateY(-3px)' : 'none'
                    }}
                >
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>{t('finance_page.pending') || 'Pending (Unpaid)'}</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#ea580c' }}>XAF {pendingRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
            </div>

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                <h3 style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', margin: 0, color: 'var(--color-text-main)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{statusFilter === 'all' ? (t('finance_page.all_invoices') || 'All Invoices') : statusFilter === 'PAID' ? 'Paid Invoices' : 'Pending Invoices'}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{filteredInvoicesList.length} Records</span>
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                            <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.client') || 'Client'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.service') || 'Service'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.date_issued') || 'Date Issued'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.amount') || 'Amount'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.status') || 'Status'}</th>
                            <th style={{ padding: '1rem', color: 'var(--color-text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>{t('finance_page.actions') || 'Actions'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoicesList.map(inv => (
                            <tr key={inv.id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background-color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-app)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                <td style={{ padding: '1rem 1.5rem', color: 'var(--color-text-main)', fontWeight: '500' }}>{inv.client?.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-main)' }}>{inv.serviceName}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{new Date(inv.date).toLocaleDateString()}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-main)', fontWeight: '600' }}>XAF {(Number(inv.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '6px',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        backgroundColor: inv.status === 'PAID' ? 'rgba(22, 163, 74, 0.1)' : inv.status === 'ISSUED' ? 'rgba(234, 179, 8, 0.1)' : 'var(--color-bg-app)',
                                        color: inv.status === 'PAID' ? '#16a34a' : inv.status === 'ISSUED' ? '#ca8a04' : 'var(--color-text-muted)'
                                    }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <button
                                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', cursor: 'pointer', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '6px', color: 'var(--color-text-main)', fontWeight: '500' }}
                                        onClick={() => setSelectedInvoice(inv)}
                                    >
                                        {t('finance_page.btn_view') || 'View'}
                                    </button>
                                    <button
                                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', cursor: 'pointer', background: 'transparent', border: '1px solid #ef4444', borderRadius: '6px', color: '#ef4444', fontWeight: '500', marginLeft: '0.5rem' }}
                                        onClick={() => deleteInvoice(inv.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Invoice View Modal - Integrated with Dark Mode */}
            {selectedInvoice && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }} onClick={() => setSelectedInvoice(null)}>
                    <div style={{
                        backgroundColor: 'var(--color-surface)', padding: '2.5rem', borderRadius: '12px', width: '600px', maxWidth: '90%',
                        boxShadow: 'var(--shadow-lg)', border: '1px solid var(--color-border)'
                    }} onClick={e => e.stopPropagation()}>

                        <div style={{ borderBottom: '2px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '2rem', color: 'var(--color-text-main)' }}>INVOICE</h1>
                                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--color-text-muted)' }}>#{selectedInvoice.id}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h3 style={{ margin: 0, color: 'var(--color-primary)' }}>New Green Energy Chad</h3>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>123 Green Ave, Chad</p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', color: 'var(--color-text-main)' }}>
                            <div>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Bill To:</h4>
                                <strong style={{ fontSize: '1.1rem', display: 'block' }}>{selectedInvoice.client?.name}</strong>
                                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Client ID: {selectedInvoice.clientId || 'N/A'}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <span style={{ color: 'var(--color-text-muted)', marginRight: '1rem' }}>Date Issued:</span>
                                    <strong style={{ color: 'var(--color-text-main)' }}>{new Date(selectedInvoice.date).toLocaleDateString()}</strong>
                                </div>
                                <div>
                                    <span style={{ color: 'var(--color-text-muted)', marginRight: '1rem' }}>Due Date:</span>
                                    <strong style={{ color: 'var(--color-text-main)' }}>{new Date(selectedInvoice.dueDate).toLocaleDateString()}</strong>
                                </div>
                            </div>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem', color: 'var(--color-text-main)' }}>
                            <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>Description</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ padding: '1rem 0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                                        <b style={{color: 'var(--color-text-main)'}}>{selectedInvoice.serviceName}</b>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>Service performed by technician</div>
                                    </td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', borderBottom: '1px solid var(--color-border)', fontWeight: 'bold' }}>
                                        XAF {selectedInvoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold', color: 'var(--color-text-main)' }}>Total Due:</td>
                                    <td style={{ textAlign: 'right', padding: '1rem 0.75rem', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--color-primary)' }}>
                                        XAF {selectedInvoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>

                        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{
                                padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700',
                                backgroundColor: selectedInvoice.status === 'PAID' ? 'rgba(22, 163, 74, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                color: selectedInvoice.status === 'PAID' ? '#16a34a' : '#ef4444'
                            }}>
                                Status: {selectedInvoice.status}
                            </span>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => setSelectedInvoice(null)}
                                    style={{ padding: '0.6rem 1.5rem', border: '1px solid var(--color-border)', backgroundColor: 'transparent', color: 'var(--color-text-main)', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    style={{ padding: '0.6rem 1.5rem', border: 'none', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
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
