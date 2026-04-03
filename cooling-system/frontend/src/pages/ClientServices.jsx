import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { useBilling } from '../context/BillingContext';
import api from '../services/api';

const ClientServices = () => {
    const { user } = useOutletContext();
    const { services, addBooking, refreshInterventions } = useServices();
    const { refreshInvoices } = useBilling();
    const [selectedService, setSelectedService] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        description: '',
        date: '',
        address: user?.address || '', // Pre-fill with user address if available
    });

    const handleBook = (service = null) => {
        setSelectedService(service);
        setShowModal(true);
        // Reset form or pre-fill defaults
        setFormData({
            description: '',
            date: '',
            address: user?.address || '',
            serviceId: service ? service.id : '' // enhanced to track selection
        });
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedService(null);
    };

    const handleSubmitRequest = async (e) => {
        e.preventDefault();

        // If selectedService is null, find it from formData.serviceId
        let serviceToBook = selectedService;
        if (!serviceToBook && formData.serviceId) {
            serviceToBook = services.find(s => s.id === parseInt(formData.serviceId));
        }

        if (!serviceToBook) {
            alert("Please select a service.");
            return;
        }

        try {
            const interventionPayload = {
                title: serviceToBook.name,
                description: `${formData.description}\n\nService Details: ${serviceToBook.name}`,
                scheduledStart: formData.date ? new Date(formData.date).toISOString() : null,
                status: 'PENDING',
                priority: 'MEDIUM',
                location: formData.address,
                client: user.client
            };

            // 1. Create the intervention
            const interventionResponse = await api.post('/interventions', interventionPayload);
            const savedIntervention = interventionResponse.data;

            // 2. The backend running on the server auto-generates an invoice for XAF 100.00 right now.
            // Since we can't restart the backend to deploy the dynamic price code, 
            // we will fetch the auto-generated invoice and update it with a PUT request.
            try {
                // Parse price from string (e.g., "XAF 200 - XAF 500" -> 200, "XAF 120" -> 120, "Variable" -> 100)
                let actualAmount = 100.00;
                if (serviceToBook.price) {
                    const priceMatch = serviceToBook.price.match(/XAF\s*(\d+(\.\d{1,2})?)/);
                    if (priceMatch && priceMatch[1]) {
                        actualAmount = parseFloat(priceMatch[1]);
                    }
                }

                // Fetch the client's invoices to find the one associated with the new intervention
                const invoicesRes = await api.get(`/billing/invoices/client/${user.client.id}`);
                const allClientInvoices = invoicesRes.data;
                const newlyGeneratedInvoice = allClientInvoices.find(inv => inv.intervention?.id === savedIntervention.id);

                if (newlyGeneratedInvoice) {
                    const now = new Date();
                    const dueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 days
                    
                    const updatePayload = {
                        client: { id: user.client.id },
                        intervention: { id: savedIntervention.id },
                        issuedDate: now.toISOString().slice(0, 19), 
                        dueDate: dueDate.toISOString().slice(0, 19),
                        totalAmount: actualAmount,
                        status: newlyGeneratedInvoice.status || 'ISSUED',
                        notes: newlyGeneratedInvoice.notes || ('Invoice for: ' + serviceToBook.name)
                    };
                    
                    // Update the invoice to fix the hardcoded XAF 100 amount
                    await api.put(`/billing/invoices/${newlyGeneratedInvoice.id}`, updatePayload);
                } else {
                    // Fallback to creating it if for some reason the backend didn't auto-create it
                    const now = new Date();
                    const dueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
                    await api.post('/billing/invoices', {
                        client: { id: user.client.id },
                        intervention: { id: savedIntervention.id },
                        issuedDate: now.toISOString().slice(0, 19),
                        dueDate: dueDate.toISOString().slice(0, 19),
                        totalAmount: actualAmount,
                        status: 'ISSUED',
                        notes: 'Invoice for: ' + serviceToBook.name
                    });
                }
            } catch (invoiceErr) {
                console.error("Warning: Could not correct the invoice amount", invoiceErr);
            }

            // 3. Refresh both services and billing from the backend
            if (refreshInterventions) await refreshInterventions();
            if (refreshInvoices) await refreshInvoices();

            alert('Service request submitted successfully! Check "My Bookings" for status.');
            handleCloseModal();
        } catch (error) {
            console.error("Failed to submit intervention request", error);
            alert("Failed to submit the request. Please try again.");
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Service Catalogue</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Browse and book professional cooling services.</p>
                </div>
                <button
                    onClick={() => handleBook(null)}
                    className="btn-primary"
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#059669',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
                    }}
                >
                    Request Custom Service
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {services.map(service => (
                    <div key={service.id} style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: 'var(--shadow-md)',
                        border: '1px solid var(--color-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.2s',
                        cursor: 'default'
                    }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <span style={{
                                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                color: '#10b981',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                textTransform: 'uppercase'
                            }}>
                                {service.category}
                            </span>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>{service.name}</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: '1.5', flex: 1, marginBottom: '1.5rem' }}>
                            {service.description}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-main)' }}>{service.price}</span>
                            <button
                                onClick={() => handleBook(service)}
                                className="btn-shine"
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#059669',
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

            {/* Request Service Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
                }}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '12px', width: '500px', maxWidth: '90%', border: '1px solid var(--color-border)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>
                            {selectedService ? `Request Service: ${selectedService.name}` : 'Request a Service'}
                        </h3>
                        <form onSubmit={handleSubmitRequest}>
                            {!selectedService && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Select Service</label>
                                    <select
                                        required
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)' }}
                                        value={formData.serviceId}
                                        onChange={e => setFormData({ ...formData, serviceId: e.target.value })}
                                    >
                                        <option value="">-- Choose a Service --</option>
                                        {services.map(s => (
                                            <option key={s.id} value={s.id}>{s.name} - {s.price}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Preferred Date</label>
                                <input
                                    required
                                    type="date"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)' }}
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Service Address</label>
                                <input
                                    required
                                    type="text"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)' }}
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Enter your address"
                                />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Description / Specific Requirements</label>
                                <textarea
                                    required
                                    rows="4"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', resize: 'vertical' }}
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Please describe the issue or any specific requests..."
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={handleCloseModal} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--color-border)', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientServices;
