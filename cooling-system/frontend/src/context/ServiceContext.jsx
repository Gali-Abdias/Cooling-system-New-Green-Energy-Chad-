import React, { createContext, useState, useContext, useEffect } from 'react';
import { servicesData } from '../data/services';
import api from '../services/api';

const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
    // Services use static catalog data but cache modifications to localStorage because there's no backend entity yet
    const [services, setServices] = useState(() => {
        const saved = localStorage.getItem('servicesCatalog');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse saved services", e);
            }
        }
        return servicesData;
    });

    useEffect(() => {
        localStorage.setItem('servicesCatalog', JSON.stringify(services));
    }, [services]);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Real bookings (Interventions) from the API
    const [bookings, setBookings] = useState([]);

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
                    price: 'XAF 0', // Price might not be in intervention
                    notes: item.title, // or description
                    clientName: item.client ? item.client.name : 'Unknown Client',
                    address: item.location || (item.client && item.client.address ? item.client.address : 'No Address'),
                    description: item.description || '',
                    technicianId: item.technician ? item.technician.id : null,
                    originalData: item
                }));
                setBookings(mappedBookings);
            }
        } catch (error) {
            console.error('Error fetching interventions natively:', error);
            setBookings([]);
        }
    };

    // Fetch interventions from API
    React.useEffect(() => {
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

    const addBooking = async (newBooking) => {
        try {
            const payload = {
                title: newBooking.serviceName,
                description: newBooking.description || newBooking.serviceName,
                status: 'PENDING',
                priority: 'MEDIUM',
                location: newBooking.address || 'Standard Location',
                scheduledStart: new Date().toISOString(),
                client: { id: loggedInUser.client?.id || 1 }
            };
            await api.post('/interventions', payload);
            fetchInterventions();
        } catch (error) {
            console.error("Failed to add booking", error);
        }
    };

    const updateBooking = async (updatedBooking) => {
        try {
            // Map back to API format
            const payload = {
                ...(updatedBooking.originalData || {}),
                title: updatedBooking.serviceName || updatedBooking.title,
                status: updatedBooking.status
            };
            
            // Only attach technician if explicitly present, otherwise preserve original or send null
            if (updatedBooking.technicianId) {
                payload.technician = { id: updatedBooking.technicianId };
            } else if (updatedBooking.originalData && updatedBooking.originalData.technician) {
                payload.technician = updatedBooking.originalData.technician;
            } else {
                payload.technician = null;
            }
            
            await api.put(`/interventions/${updatedBooking.id}`, payload);
            
            // Immediately update the local state array so React re-renders instantly
            setBookings(prev => prev.map(b => b.id === updatedBooking.id ? { ...b, status: updatedBooking.status } : b));
            
            await fetchInterventions();
        } catch (error) {
            console.error("Failed to update booking", error);
            if(error.response) console.error("Response: ", error.response.data);
            throw error; // Important to throw so the UI handleAccept can catch it!
        }
    };

    return (
        <ServiceContext.Provider value={{ 
            services, 
            bookings, 
            setBookings, 
            updateService, 
            addService, 
            deleteService, 
            addBooking, 
            updateBooking, 
            refreshInterventions: fetchInterventions 
        }}>
            {children}
        </ServiceContext.Provider>
    );
};

export const useServices = () => useContext(ServiceContext);
