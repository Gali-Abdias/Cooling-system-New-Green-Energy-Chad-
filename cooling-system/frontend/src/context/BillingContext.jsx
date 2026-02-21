import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const BillingContext = createContext();

export const useBilling = () => useContext(BillingContext);

export const BillingProvider = ({ children }) => {
    // Shared mock data as fallback, but initialized as empty
    const [invoices, setInvoices] = useState([]);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Fetch invoices from API
    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                let url = '/billing/invoices';
                if (loggedInUser.role === 'CLIENT' && loggedInUser.client?.id) {
                    url = `/billing/invoices/client/${loggedInUser.client.id}`;
                }
                const response = await api.get(url);
                if (response.data && Array.isArray(response.data)) {
                    // Map API data if needed, or just set it
                    const mappedInvoices = response.data.map(item => ({
                        id: item.id,
                        serviceName: item.service?.name || "Service",
                        date: item.issuedDate ? new Date(item.issuedDate).toLocaleDateString() : 'TBD',
                        dueDate: item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'TBD',
                        amount: item.totalAmount || 0,
                        status: item.status,
                        client: { name: item.client?.name || 'Unknown' }
                    }));
                    setInvoices(mappedInvoices.length > 0 ? mappedInvoices : []);
                }
            } catch (error) {
                console.error("Error fetching invoices natively, fallback to mock data:", error);
                setInvoices([]);
            }
        };
        fetchInvoices();
    }, []);

    const payInvoice = async (id) => {
        setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
    };

    const addInvoice = (invoice) => {
        setInvoices([...invoices, invoice]);
    };

    return (
        <BillingContext.Provider value={{ invoices, payInvoice, addInvoice }}>
            {children}
        </BillingContext.Provider>
    );
};
