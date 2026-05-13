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
                const parsed = JSON.parse(saved);
                return parsed.map(s => {
                    const fresh = servicesData.find(f => f.id === s.id);
                    return fresh ? { ...s, basePrice: fresh.basePrice || s.basePrice } : s;
                });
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
                const mappedBookings = response.data.map(item => {
                    // Look up the service in the current dynamic 'services' catalog to match user modifications
                    const catalogService = services.find(s => s.name === item.title || s.name === item.serviceName);
                    const displayPrice = catalogService 
                        ? (catalogService.price === 'Variable' ? `From XAF ${catalogService.basePrice.toLocaleString()}` : catalogService.price) 
                        : 'XAF 0';

                    return {
                        id: item.id,
                        serviceName: item.title,
                        date: item.scheduledStart ? new Date(item.scheduledStart).toLocaleDateString() : 'TBD',
                        status: item.status,
                        price: displayPrice,
                        notes: item.title, // or description
                        clientName: item.client ? item.client.name : 'Unknown Client',
                        clientPhone: item.client ? item.client.phone : 'Not provided',
                        clientEmail: item.client ? item.client.email : 'Not provided',
                        address: item.location || (item.client && item.client.address ? item.client.address : 'No Address'),
                        description: item.description || '',
                        technicianId: item.technician ? item.technician.id : null,
                        originalData: item
                    };
                });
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
            // Build a clean payload without spreading originalData to prevent detached entity errors
            const payload = {
                title: updatedBooking.serviceName || updatedBooking.title || updatedBooking.originalData?.title,
                status: updatedBooking.status,
                description: updatedBooking.description || updatedBooking.originalData?.description,
                location: updatedBooking.address || updatedBooking.originalData?.location,
                scheduledStart: updatedBooking.originalData?.scheduledStart,
                scheduledEnd: updatedBooking.originalData?.scheduledEnd,
                priority: updatedBooking.originalData?.priority || 'MEDIUM'
            };
            
            // Simplify Technician reference to just ID
            const techId = updatedBooking.technicianId || updatedBooking.originalData?.technician?.id;
            if (techId) {
                payload.technician = { id: Number(techId) };
            } else {
                payload.technician = null;
            }

            // Simplify Client reference to just ID (CRITICAL: client is usually mandatory)
            const clientId = updatedBooking.originalData?.client?.id;
            if (clientId) {
                payload.client = { id: Number(clientId) };
            }
            
            await api.put(`/interventions/${updatedBooking.id}`, payload);
            
            // Immediately update the local state array so React re-renders instantly
            setBookings(prev => prev.map(b => b.id === updatedBooking.id ? { ...b, ...updatedBooking } : b));
            
            await fetchInterventions();
        } catch (error) {
            console.error("Failed to update booking", error);
            if(error.response) console.error("Response: ", error.response.data);
            throw error; // Important to throw so the UI handleAccept can catch it!
        }
    };

    const deleteBooking = async (id) => {
        try {
            await api.delete(`/interventions/${id}`);
            setBookings(prev => prev.filter(b => b.id !== id));
        } catch (error) {
            console.error("Failed to delete booking", error);
            throw error;
        }
    };

    const deleteInterventions = async (ids) => {
        try {
            await api.delete('/interventions/batch', { data: ids });
            setBookings(prev => prev.filter(b => !ids.includes(b.id)));
        } catch (error) {
            console.error("Failed to delete bookings", error);
            throw error;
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
            deleteBooking,
            deleteInterventions,
            refreshInterventions: fetchInterventions 
        }}>
            {children}
        </ServiceContext.Provider>
    );
};

export const useServices = () => useContext(ServiceContext);
