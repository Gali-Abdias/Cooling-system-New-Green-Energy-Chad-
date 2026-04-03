import React, { useState, useEffect } from 'react';
import { useContracts } from '../context/ContractContext';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

const Contracts = () => {
    const { contracts, addContract, updateContract, deleteContract } = useContracts();
    const { refreshInterventions } = useServices();
    const { refreshInvoices } = useBilling();
    const [showModal, setShowModal] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentContractId, setCurrentContractId] = useState(null);
    const location = useLocation();

    // Check if the current user is a manager based on the URL
    const isManager = location.pathname.startsWith('/manager');
    const [clients, setClients] = useState([]);

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await api.get('/clients');
                setClients(response.data);
            } catch (error) {
                console.error('Error fetching clients:', error);
            }
        };
        fetchClients();
    }, []);

    const [formData, setFormData] = useState({
        title: '',
        clientId: '',
        type: 'ANNUAL_MAINTENANCE',
        price: '',
        endDate: '',
        content: ''
    });

    const resetForm = () => {
        setFormData({ title: '', clientId: '', type: 'ANNUAL_MAINTENANCE', price: '', endDate: '', content: '' });
        setIsEditMode(false);
        setCurrentContractId(null);
    };

    const handleOpenCreate = () => {
        resetForm();
        setShowModal(true);
    };

    const handleOpenEdit = (contract) => {
        setFormData({
            title: contract.title,
            clientId: contract.client?.id || '',
            type: contract.type,
            price: contract.price,
            endDate: contract.endDate,
            content: contract.content
        });
        setCurrentContractId(contract.id);
        setIsEditMode(true);
        setShowModal(true);
    };

    const [viewContract, setViewContract] = useState(null);

    const handleViewContract = (contract) => {
        setViewContract(contract);
    };

    const handleCloseView = () => {
        setViewContract(null);
    };

    const handleSaveContract = async (e) => {
        e.preventDefault();

        if (!formData.clientId) {
            alert('Please select a client.');
            return;
        }

        const payload = {
            title: formData.title,
            type: formData.type,
            price: formData.price,
            endDate: formData.endDate,
            description: formData.content, // backend uses 'description' for content
            client: { id: formData.clientId }
        };

        if (isEditMode) {
            const original = contracts.find(c => c.id === currentContractId);
            const updated = {
                ...(original?.originalData || {}),
                id: currentContractId,
                ...payload,
                status: original ? original.status : 'ACTIVE', // Keep existing status logic or default to ACTIVE/PENDING
            };

            try {
                await updateContract(updated);
                if (refreshInterventions) await refreshInterventions();
                if (refreshInvoices) await refreshInvoices();
                alert('Contract Updated Successfully!');
                setShowModal(false);
                resetForm();
            } catch (error) {
                console.error(error);
                alert('Failed to update contract');
            }
        } else {
            const newContract = {
                ...payload,
                status: 'PENDING',
            };
            try {
                await addContract(newContract);
                if (refreshInterventions) await refreshInterventions();
                if (refreshInvoices) await refreshInvoices();
                alert('Contract Created! Client can now view and accept it.');
                setShowModal(false);
                resetForm();
            } catch (error) {
                alert('Failed to create contract');
            }
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this contract?')) {
            deleteContract(id);
        }
    };

    return (
        <div style={{ padding: '2rem', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>Maintenance Contracts</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Manage service agreements and rules.</p>
                </div>
                {!isManager && (
                    <button
                        onClick={handleOpenCreate}
                        className="btn btn-primary"
                        style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#10b981', color: 'white', border: 'none', fontWeight: '600' }}
                    >
                        + New Contract
                    </button>
                )}
            </div>

            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1rem' }}>Title</th>
                            <th style={{ padding: '1rem' }}>Client</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>{isManager ? 'Client Acceptance' : 'Status'}</th>
                            <th style={{ padding: '1rem' }}>End Date</th>
                            <th style={{ padding: '1rem' }}>Price</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {contracts.map(contract => (
                            <tr key={contract.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>{contract.title}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{contract.clientName || contract.client?.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>
                                    {contract.type === 'ANNUAL_MAINTENANCE' ? 'Annual Maintenance' :
                                        contract.type === 'MONTHLY_SUPPORT' ? 'Monthly Support' :
                                            contract.type === 'ON_CALL' ? 'On Call' :
                                                contract.type === 'WARRANTY' ? 'Warranty' : contract.type}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        backgroundColor: contract.status === 'ACTIVE' ? '#dcfce7' : '#fef9c3',
                                        color: contract.status === 'ACTIVE' ? '#166534' : '#854d0e'
                                    }}>
                                        {contract.status === 'ACTIVE' ? 'Accepted' : contract.status === 'PENDING' ? 'Pending' : contract.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{contract.endDate}</td>
                                <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--color-text-main)' }}>XAF {contract.price}</td>
                                <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', cursor: 'pointer' }}
                                        onClick={() => handleViewContract(contract)}
                                    >
                                        View
                                    </button>
                                    {!isManager && (
                                        <>
                                            <button
                                                style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', backgroundColor: '#eff6ff', color: '#059669', cursor: 'pointer', fontWeight: '600' }}
                                                onClick={() => handleOpenEdit(contract)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', backgroundColor: '#fee2e2', color: '#dc2626', cursor: 'pointer', fontWeight: '600' }}
                                                onClick={() => handleDelete(contract.id)}
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {contracts.length === 0 && (
                            <tr>
                                <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No contracts found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* View Contract Modal */}
            {viewContract && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }} onClick={handleCloseView}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '12px', width: '500px', maxWidth: '90%' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ margin: 0, color: 'var(--color-text-main)' }}>{viewContract.title}</h3>
                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                    {viewContract.type === 'ANNUAL_MAINTENANCE' ? 'Annual Maintenance' :
                                        viewContract.type === 'MONTHLY_SUPPORT' ? 'Monthly Support' :
                                            viewContract.type === 'ON_CALL' ? 'On Call' :
                                                viewContract.type === 'WARRANTY' ? 'Warranty' : viewContract.type} • {viewContract.endDate}
                                </span>
                            </div>
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600',
                                backgroundColor: viewContract.status === 'ACTIVE' ? '#dcfce7' : '#fef9c3',
                                color: viewContract.status === 'ACTIVE' ? '#166534' : '#854d0e'
                            }}>
                                {viewContract.status === 'ACTIVE' ? 'Accepted' : viewContract.status}
                            </span>
                        </div>

                        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--color-bg-app)', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong style={{ color: 'var(--color-text-muted)' }}>Client:</strong> <span style={{ color: 'var(--color-text-main)', fontWeight: '600' }}>{viewContract.clientName || viewContract.client?.name}</span>
                            </div>
                            <div style={{ marginBottom: '0.5rem' }}>
                                <strong style={{ color: 'var(--color-text-muted)' }}>Price:</strong> <span style={{ color: 'var(--color-text-main)' }}>XAF {viewContract.price}</span>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>Terms & Conditions</h4>
                            <p style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '0.9rem', lineHeight: '1.5', whiteSpace: 'pre-line' }}>{viewContract.content}</p>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <button onClick={handleCloseView} style={{ padding: '0.5rem 1.5rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', cursor: 'pointer' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create/Edit Contract Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '12px', width: '500px', maxWidth: '90%' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>
                            {isEditMode ? 'Edit Contract' : 'Create New Contract'}
                        </h3>
                        <form onSubmit={handleSaveContract}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Contract Title</label>
                                <input required type="text" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                    value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Gold Service Plan" />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Client</label>
                                <select required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                    value={formData.clientId} onChange={e => setFormData({ ...formData, clientId: e.target.value })}>
                                    <option value="" disabled>Select a client</option>
                                    {clients.map(client => (
                                        <option key={client.id} value={client.id}>{client.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Type</label>
                                    <select style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                        value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                        <option value="ANNUAL_MAINTENANCE">Annual Maintenance</option>
                                        <option value="MONTHLY_SUPPORT">Monthly Support</option>
                                        <option value="ON_CALL">On Call</option>
                                        <option value="WARRANTY">Warranty</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Price (XAF)</label>
                                    <input required type="number" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                        value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>End Date</label>
                                <input required type="date" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                    value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Contract Rules & Terms</label>
                                <textarea required rows="6" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', resize: 'vertical' }}
                                    value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    placeholder={`Enter terms here...\n\nBest regards,\nNew Green Energy Chad`} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--color-border)', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
                                    {isEditMode ? 'Save Changes' : 'Create Contract'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Contracts;
