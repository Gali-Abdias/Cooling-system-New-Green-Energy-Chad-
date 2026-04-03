import React, { useState } from 'react';
import { useContracts } from '../context/ContractContext';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';

const ClientContracts = () => {
    // Access global contracts state
    const { contracts, updateContract } = useContracts();
    const { refreshInterventions } = useServices();
    const { refreshInvoices } = useBilling();
    const [selectedContract, setSelectedContract] = useState(null);

    // In a real app, we'd filter by logged-in user ID. 
    // For this mock, we show all contracts.
    const myContracts = contracts;

    const handleAccept = async (contract) => {
        if (window.confirm(`Do you accept the terms of the "${contract.title}"?`)) {
            try {
                // Update via context using original backend representation
                const payload = {
                    ...contract.originalData,
                    status: 'ACTIVE'
                };
                await updateContract(payload);

                // Refresh dashboards
                if (refreshInterventions) await refreshInterventions();
                if (refreshInvoices) await refreshInvoices();

                // Close modal
                setSelectedContract(null);
                alert('Contract Accepted Successfully!');
            } catch (error) {
                console.error(error);
                alert('Failed to accept contract. Ensure the system is online.');
            }
        }
    };

    return (
        <div style={{ fontFamily: 'var(--font-sans)' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--slate-900)', marginBottom: '0.5rem' }}>Maintenance Contracts</h1>
                <p style={{ color: 'var(--slate-500)' }}>Review and manage your service agreements.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {myContracts.map(contract => (
                    <div key={contract.id} className="card" style={{
                        backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '2rem',
                        boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)',
                        display: 'flex', flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em',
                                backgroundColor: contract.status === 'ACTIVE' ? '#dcfce7' : '#fef9c3',
                                color: contract.status === 'ACTIVE' ? '#166534' : '#854d0e',
                                textTransform: 'uppercase'
                            }}>
                                {contract.status}
                            </span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--slate-800)' }}>${contract.price}</span>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--slate-900)', marginBottom: '0.5rem' }}>{contract.title}</h3>
                        <div style={{ fontSize: '0.9rem', color: 'var(--slate-500)', marginBottom: '1.5rem' }}>
                            Valid until: {contract.endDate}
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={() => setSelectedContract(contract)}
                                style={{
                                    flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)',
                                    backgroundColor: 'var(--color-surface)', color: 'var(--slate-600)', fontWeight: '600', cursor: 'pointer'
                                }}
                            >
                                Read Rules
                            </button>
                            {contract.status === 'PENDING' && (
                                <button
                                    onClick={() => handleAccept(contract)}
                                    className="btn-shine"
                                    style={{
                                        flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none',
                                        backgroundColor: '#10b981', color: 'white', fontWeight: '600', cursor: 'pointer'
                                    }}
                                >
                                    Accept
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Read Rules Modal */}
            {selectedContract && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }} onClick={() => setSelectedContract(null)}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', width: '600px', maxWidth: '90%', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>{selectedContract.title}</h2>
                            <p style={{ margin: '0.5rem 0 0', color: 'var(--color-text-muted)' }}>Terms & Conditions</p>
                        </div>

                        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--color-text-main)', marginBottom: '2rem', backgroundColor: 'var(--color-bg-app)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                            {selectedContract.content || "No detailed rules provided."}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setSelectedContract(null)}
                                style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                            >
                                Close
                            </button>
                            {selectedContract.status === 'PENDING' && (
                                <button
                                    onClick={() => handleAccept(selectedContract)}
                                    style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: '600', cursor: 'pointer' }}
                                >
                                    Accept Contract
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientContracts;
