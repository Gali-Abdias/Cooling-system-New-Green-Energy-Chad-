package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {
    List<Contract> findByClientId(Long clientId);

    List<Contract> findByStatus(com.newgreenenergy.cooling_system.model.ContractStatus status);
}
