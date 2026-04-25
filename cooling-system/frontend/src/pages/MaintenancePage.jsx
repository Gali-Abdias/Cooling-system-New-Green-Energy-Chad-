import React from 'react';
import { Settings, Construction, AlertTriangle } from 'lucide-react';

const MaintenancePage = () => {
    return (
        <div style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f8fafc',
            fontFamily: "'Inter', sans-serif",
            textAlign: 'center',
            padding: '2rem'
        }}>
            <div style={{
                backgroundColor: '#fffbeb',
                color: '#d97706',
                padding: '1.5rem',
                borderRadius: '50%',
                marginBottom: '2rem',
                animation: 'pulse 2s infinite'
            }}>
                <Construction size={64} />
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#1e293b', marginBottom: '1rem' }}>
                System Under Maintenance
            </h1>
            
            <p style={{ fontSize: '1.1rem', color: '#64748b', maxWidth: '600px', lineHeight: '1.6', marginBottom: '2.5rem' }}>
                We're currently performing some scheduled upgrades to improve your experience. 
                The system will be back online shortly. We apologize for the inconvenience.
            </p>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '1rem 2rem',
                backgroundColor: 'white',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                color: '#64748b',
                fontWeight: '600'
            }}>
                <AlertTriangle size={20} color="#f59e0b" />
                Estimated time remaining: 30 minutes
            </div>

            <style>
                {`
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.8; }
                    100% { transform: scale(1); opacity: 1; }
                }
                `}
            </style>
        </div>
    );
};

export default MaintenancePage;
