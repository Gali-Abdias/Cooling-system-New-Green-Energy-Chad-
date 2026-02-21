import React, { createContext, useState, useContext, useEffect } from 'react';
import { servicesData } from '../data/services';
import api from '../services/api';

const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
    // Services use static catalog data because there's no backend entity yet
    const [services, setServices] = useState(servicesData);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Real bookings (Interventions) from the API
    const [bookings, setBookings] = useState([]);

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
                    setBookings(mappedBookings);
                }
            } catch (error) {
                console.error('Error fetching interventions natively:', error);
                setBookings([]);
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
