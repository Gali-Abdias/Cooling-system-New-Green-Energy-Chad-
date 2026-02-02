import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';

const ClientServices = () => {
    const { user } = useOutletContext();
    const { services } = useServices(); // Access shared state
    const [selectedService, setSelectedService] = useState(null);

    const handleBook = (service) => {
        setSelectedService(service);
        // In a real app, this would open a modal or navigate to a booking flow
        alert(`Booking request started for: ${service.name}`);
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem' }}>Service Catalogue</h1>
                <p style={{ color: '#64748b' }}>Browse and book professional cooling services.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {services.map(service => (
                    <div key={service.id} style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #f1f5f9',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.2s',
                        cursor: 'default'
                    }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <span style={{
                                backgroundColor: '#dbeafe',
                                color: '#2563eb',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                textTransform: 'uppercase'
                            }}>
                                {service.category}
                            </span>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>{service.name}</h3>
                        <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.5', flex: 1, marginBottom: '1.5rem' }}>
                            {service.description}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>{service.price}</span>
                            <button
                                onClick={() => handleBook(service)}
                                className="btn-shine"
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#2563eb',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem'
                                }}
                            >
                                Book Now
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ClientServices;
