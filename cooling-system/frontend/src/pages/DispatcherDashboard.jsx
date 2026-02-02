import React from 'react';

const DispatcherDashboard = () => {
    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            {/* Sidebar / List View */}
            <div style={{ width: '350px', backgroundColor: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                    <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Technician Status</h2>
                    <input type="text" placeholder="Search technicians..." style={{ width: '100%', padding: '0.5rem', marginTop: '1rem', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
                </div>

                <div style={{ overflowY: 'auto', flex: 1 }}>
                    <TechItem name="John Doe" status="Available" location="sector 4" color="#22c55e" />
                    <TechItem name="Jane Smith" status="Busy - Repairing" location="sector 1" color="#f59e0b" />
                    <TechItem name="Mike Ross" status="Busy - Driving" location="sector 7" color="#f59e0b" />
                    <TechItem name="Sarah Conner" status="Offline" location="Unknown" color="#94a3b8" />
                </div>
            </div>

            {/* Map Area */}
            <div style={{ flex: 1, backgroundColor: '#e2e8f0', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', backgroundColor: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                    <h3 style={{ margin: '0 0 1rem 0' }}>Unassigned Jobs (3)</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ padding: '0.5rem', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '4px', color: '#b91c1c', fontSize: '0.9rem' }}>🚨 Emergency: Server Overheat</div>
                        <div style={{ padding: '0.5rem', backgroundColor: '#f1f5f9', borderRadius: '4px', fontSize: '0.9rem' }}>Routine: Filter Change (Client B)</div>
                    </div>
                </div>

                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2rem' }}>Map View Placeholder</h2>
                        <p>Integration with Google Maps / Leaflet</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TechItem = ({ name, status, location, color }) => (
    <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: color }}></div>
        <div>
            <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{name}</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{status} • {location}</div>
        </div>
    </div>
);

export default DispatcherDashboard;
