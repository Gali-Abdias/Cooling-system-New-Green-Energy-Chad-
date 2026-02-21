import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
    // Shared mock data initially empty, API handles loading
    const [contracts, setContracts] = useState([]);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Fetch contracts from API
    useEffect(() => {
        const fetchContracts = async () => {
            try {
                let url = '/contracts';
                if (loggedInUser.role === 'CLIENT' && loggedInUser.client?.id) {
                    url = `/contracts/client/${loggedInUser.client.id}`;
                }
                const response = await api.get(url);
                if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                    const mappedContracts = response.data.map(item => ({
                        id: item.id,
                        title: item.title || `Contract #${item.id}`,
                        clientName: item.client?.name || 'Unknown',
                        type: item.type,
                        status: item.status,
                        endDate: item.endDate ? new Date(item.endDate).toLocaleDateString() : 'TBD',
                        price: item.price !== null ? item.price : '0.00',
                        content: item.description || ''
                    }));
                    setContracts(mappedContracts);
                } else {
                    setContracts([]);
                }
            } catch (error) {
                console.error("Error fetching contracts natively:", error);
                setContracts([]);
            }
        };
        fetchContracts();
    }, []);

    const updateContract = async (updatedContract) => {
        try {
            const response = await api.put(`/contracts/${updatedContract.id}`, updatedContract);
            setContracts(contracts.map(c => c.id === updatedContract.id ? { ...c, ...response.data, title: response.data.title || `Contract #${response.data.id}` } : c));
        } catch (error) {
            console.error("Error updating contract:", error);
            throw error;
        }
    };

    const addContract = async (newContract) => {
        try {
            const response = await api.post('/contracts', newContract);
            const savedContract = {
                id: response.data.id,
                title: response.data.title || `Contract #${response.data.id}`,
                clientName: response.data.client?.name || 'Unknown',
                type: response.data.type,
                status: response.data.status,
                endDate: response.data.endDate ? new Date(response.data.endDate).toLocaleDateString() : 'TBD',
                price: response.data.price !== null ? response.data.price : '0.00',
                content: response.data.description || ''
            };
            setContracts([...contracts, savedContract]);
        } catch (error) {
            console.error("Error creating contract:", error);
            throw error;
        }
    };

    const deleteContract = async (id) => {
        try {
            await api.delete(`/contracts/${id}`);
            setContracts(contracts.filter(c => c.id !== id));
        } catch (error) {
            console.error("Error deleting contract:", error);
            throw error;
        }
    };

    return (
        <ContractContext.Provider value={{ contracts, updateContract, addContract, deleteContract }}>
            {children}
        </ContractContext.Provider>
    );
};

export const useContracts = () => useContext(ContractContext);
