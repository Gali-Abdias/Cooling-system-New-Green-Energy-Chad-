import React, { createContext, useState, useContext } from 'react';

const BillingContext = createContext();

export const useBilling = () => useContext(BillingContext);

export const BillingProvider = ({ children }) => {
    // Shared mock data
    const [invoices, setInvoices] = useState([
        { id: 'INV-2024-001', serviceName: 'AC Installation', date: '2024-12-12', dueDate: '2025-01-12', amount: 450.00, status: 'PAID', client: { name: 'Client User' } },
        { id: 'INV-2025-001', serviceName: 'Annual Maintenance', date: '2025-01-16', dueDate: '2025-02-16', amount: 120.00, status: 'UNPAID', client: { name: 'Client User' } },
        { id: 'INV-2025-002', serviceName: 'Filter Replacement', date: '2025-01-22', dueDate: '2025-02-22', amount: 50.00, status: 'UNPAID', client: { name: 'Client User' } },
        { id: 'INV-2025-003', serviceName: 'Emergency Repair', date: '2025-01-25', dueDate: '2025-02-25', amount: 300.00, status: 'ISSUED', client: { name: 'Galia' } },
    ]);

    const payInvoice = (id) => {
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
