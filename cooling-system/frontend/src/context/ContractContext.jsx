import React, { createContext, useState, useContext } from 'react';
import { contractsData } from '../data/contracts';

const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
    const [contracts, setContracts] = useState(contractsData);

    const updateContract = (updatedContract) => {
        setContracts(contracts.map(c => c.id === updatedContract.id ? updatedContract : c));
    };

    const addContract = (newContract) => {
        setContracts([...contracts, newContract]);
    };

    const deleteContract = (id) => {
        setContracts(contracts.filter(c => c.id !== id));
    };

    return (
        <ContractContext.Provider value={{ contracts, updateContract, addContract, deleteContract }}>
            {children}
        </ContractContext.Provider>
    );
};

export const useContracts = () => useContext(ContractContext);
