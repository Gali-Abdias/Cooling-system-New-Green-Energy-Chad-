import React from 'react';
import DashboardCard from '../components/DashboardCard';
import { TrendingUp, CheckCircle, HelpCircle } from 'lucide-react';

const SalesDashboard = () => {
    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Sales & CRM</h1>
                <button className="btn btn-primary">+ New Quote</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <DashboardCard title="Pipeline Value" value="XAF 125k" variant="blue" icon={TrendingUp} />
                <DashboardCard title="Deals Won (Month)" value="8" variant="teal" icon={CheckCircle} />
                <DashboardCard title="Open Inquiries" value="15" variant="orange" icon={HelpCircle} />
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
