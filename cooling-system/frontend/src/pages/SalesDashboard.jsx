import React from 'react';

const SalesDashboard = () => {
    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Sales & CRM</h1>
                <button className="btn btn-primary">+ New Quote</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={statCard}>
                    <h3>Pipeline Value</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>XAF 125k</p>
                </div>
                <div style={statCard}>
                    <h3>Deals Won (Month)</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#16a34a' }}>8</p>
                </div>
                <div style={statCard}>
                    <h3>Open Inquiries</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ea580c' }}>15</p>
                </div>
            </div>

            <div className="card">
                <h3>Recent Inquiries</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                            <th style={{ padding: '1rem' }}>Client</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>Date</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Hotel N'Djamena</td>
                            <td>Commercial - Install</td>
                            <td>Jan 16, 2026</td>
                            <td><span style={badgeNew}>New</span></td>
                            <td><button className="btn btn-outline btn-sm">Reply</button></td>
                        </tr>
                        <tr>
                            <td>Villa 45</td>
                            <td>Residential - Repair</td>
                            <td>Jan 15, 2026</td>
                            <td><span style={badgePending}>Quoted</span></td>
                            <td><button className="btn btn-outline btn-sm">Follow Up</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const statCard = {
    backgroundColor: 'var(--color-surface)',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    border: '1px solid var(--color-border)'
};

const badgeNew = {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    padding: '0.2rem 0.6rem',
    borderRadius: '1rem',
    fontSize: '0.8rem',
    fontWeight: 'bold'
};

const badgePending = {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    padding: '0.2rem 0.6rem',
    borderRadius: '1rem',
    fontSize: '0.8rem',
    fontWeight: 'bold'
};

export default SalesDashboard;
