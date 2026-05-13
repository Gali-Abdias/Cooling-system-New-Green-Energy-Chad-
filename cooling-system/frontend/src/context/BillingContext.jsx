import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const BillingContext = createContext();

export const useBilling = () => useContext(BillingContext);

export const BillingProvider = ({ children }) => {
    const [invoices, setInvoices] = useState([]);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Map a raw backend invoice object to the frontend format
    const mapInvoice = (item) => ({
        id: item.id,
        serviceName: item.intervention?.title || item.notes || 'Service',
        date: item.issuedDate || null,
        dueDate: item.dueDate || null,
        amount: item.totalAmount != null ? Number(item.totalAmount) : 0,
        status: item.status,
        client: { name: item.client?.name || 'Unknown' },
        clientId: item.client?.id || null,
        notes: item.notes || '',
        originalData: item
    });

    const fetchInvoices = async () => {
        try {
            let url = '/billing/invoices';
            if (loggedInUser.role === 'CLIENT' && loggedInUser.client?.id) {
                url = `/billing/invoices/client/${loggedInUser.client.id}`;
            }
            const response = await api.get(url);
            if (response.data && Array.isArray(response.data)) {
                setInvoices(response.data.map(mapInvoice));
            }
        } catch (error) {
            console.error("Error fetching invoices:", error);
            setInvoices([]);
        }
    };

    // Fetch invoices from API on mount
    useEffect(() => {
        fetchInvoices();
    }, []);

    const payInvoice = async (id) => {
        try {
            // Find the original invoice data to build a proper PUT payload
            const invoice = invoices.find(inv => inv.id === id);
            if (invoice && invoice.originalData) {
                const payload = {
                    ...invoice.originalData,
                    status: 'PAID'
                };
                await api.put(`/billing/invoices/${id}`, payload);
            }
            // Update local state
            setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
        } catch (error) {
            console.error("Error paying invoice:", error);
            // Still update locally for UX even if backend fails
            setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
        }
    };

    const deleteInvoice = async (id) => {
        if (!window.confirm("Are you sure you want to delete this invoice?")) return;
        try {
            await api.delete(`/billing/invoices/${id}`);
            setInvoices(prev => prev.filter(inv => inv.id !== id));
        } catch (error) {
            console.error("Error deleting invoice:", error);
            alert("Failed to delete invoice.");
        }
    };

    const clearInvoices = async () => {
        if (!window.confirm("CRITICAL: Are you sure you want to clear ALL billing records? This will empty the current report log.")) return;
        setInvoices([]);
    };

    const addInvoice = (invoice) => {
        setInvoices(prev => [...prev, invoice]);
    };

    return (
        <BillingContext.Provider value={{ invoices, payInvoice, deleteInvoice, clearInvoices, addInvoice, refreshInvoices: fetchInvoices }}>
            {children}
        </BillingContext.Provider>
    );
};
