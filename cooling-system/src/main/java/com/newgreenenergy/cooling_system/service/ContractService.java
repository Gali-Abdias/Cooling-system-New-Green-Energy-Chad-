package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Contract;
import com.newgreenenergy.cooling_system.repository.ContractRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ContractService {

    @Autowired
    private ContractRepository contractRepository;

    public List<Contract> getAllContracts() {
        return contractRepository.findAll();
    }

    public List<Contract> getContractsByClientId(Long clientId) {
        return contractRepository.findByClientId(clientId);
    }

    public Optional<Contract> getContractById(Long id) {
        return contractRepository.findById(id);
    }

    public Contract createContract(Contract contract) {
        return contractRepository.save(contract);
    }

    public Contract updateContract(Long id, Contract details) {
        return contractRepository.findById(id)
                .map(contract -> {
                    contract.setStartDate(details.getStartDate());
                    contract.setEndDate(details.getEndDate());
                    contract.setStatus(details.getStatus());
                    contract.setType(details.getType());
                    contract.setPrice(details.getPrice());
                    contract.setDescription(details.getDescription());
                    contract.setAutoRenewal(details.getAutoRenewal());
                    // Client usually doesn't change, but if needed logic can be added
                    return contractRepository.save(contract);
                })
                .orElseThrow(() -> new RuntimeException("Contract not found with id " + id));
    }

    public void deleteContract(Long id) {
        contractRepository.deleteById(id);
    }
}
