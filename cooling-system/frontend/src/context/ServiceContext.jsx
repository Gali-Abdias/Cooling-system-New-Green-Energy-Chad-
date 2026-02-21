import React, { createContext, useState, useContext } from 'react';
import { servicesData } from '../data/services';
import api from '../services/api';

const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
    const [services, setServices] = useState(servicesData);
    // Add current user state to context if we want to fetch based on it.
    // However, it's easier to retrieve from localStorage directly in the provider.
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Moved mock bookings here to be shared
    // Moved mock bookings here to be shared
    const [bookings, setBookings] = useState([
        { id: 101, serviceName: 'AC Installation', date: '2025-12-10', status: 'COMPLETED', price: '$450', notes: 'Unit installed in master bedroom', clientName: 'Alice Johnson', address: '123 Maple Ave, Springfield', description: 'Full installation of a 1.5 ton split AC unit. Customer requested quiet mode configuration.', technicianId: 1 },
        { id: 102, serviceName: 'Annual Maintenance', date: '2026-01-15', status: 'ACCEPTED', price: '$120', notes: 'Scheduled for 10 AM', clientName: 'Bob Smith', address: '456 Oak Ln, Metropolis', description: 'Standard annual checkup for HVAC system. Check coolant levels and clean filters.', technicianId: 1 },
        { id: 103, serviceName: 'Filter Replacement', date: '2026-01-20', status: 'PENDING', price: '$50', notes: 'Waiting for technician assignment', clientName: 'Charlie Brown', address: '789 Pine St, Gotham', description: 'Replace HEPA filters for central air unit.', technicianId: 2 },
        { id: 104, serviceName: 'Emergency Repair', date: '2025-11-05', status: 'CANCELLED', price: '-', notes: 'Issue resolved by client', clientName: 'Diana Prince', address: '101 Wonder Blvd, Themyscira', description: 'AC creating loud noise. Urgent request.', technicianId: 1 },
    ]);

    // Fetch interventions from API
    React.useEffect(() => {
        const fetchInterventions = async () => {
            try {
                let url = '/interventions';
                if (loggedInUser.role === 'CLIENT' && loggedInUser.client?.id) {
                    url = `/interventions/client/${loggedInUser.client.id}`;
                }

                const response = await api.get(url);
                if (response.data && Array.isArray(response.data)) {
                    // Map API data to our booking format
                    const mappedBookings = response.data.map(item => ({
                        id: item.id,
                        serviceName: item.title,
                        date: item.scheduledStart ? new Date(item.scheduledStart).toLocaleDateString() : 'TBD',
                        status: item.status,
                        price: '$0', // Price might not be in intervention
                        notes: item.title, // or description
                        clientName: item.client ? item.client.name : 'Unknown Client',
                        address: item.location || (item.client && item.client.address ? item.client.address : 'No Address'),
                        description: item.description || '',
                        technicianId: item.technician ? item.technician.id : null
                    }));
                    // Combine with mock or replace? For "real" feel, we might want to prioritize API
                    // But to keep existing functionality working, maybe append?
                    // Actually, user wants "real name", so let's use the API list + maybe mocks if API is empty?
                    // Let's prepend API data to mocks for now so we see both
                    setBookings(prev => [...mappedBookings, ...prev]);
                }
            } catch (error) {
                console.error('Error fetching interventions:', error);
            }
        };
        fetchInterventions();
    }, []);



    const updateService = (updatedService) => {
        setServices(services.map(s => s.id === updatedService.id ? updatedService : s));
    };

    const addService = (newService) => {
        setServices([...services, newService]);
    };

    const deleteService = (id) => {
        setServices(services.filter(s => s.id !== id));
    };

    const addBooking = (newBooking) => {
        setBookings([...bookings, newBooking]);
    };

    const updateBooking = (updatedBooking) => {
        setBookings(bookings.map(b => b.id === updatedBooking.id ? updatedBooking : b));
    };

    return (
        <ServiceContext.Provider value={{ services, bookings, setBookings, updateService, addService, deleteService, addBooking, updateBooking }}>
            {children}
        </ServiceContext.Provider>
    );
};

export const useServices = () => useContext(ServiceContext);
