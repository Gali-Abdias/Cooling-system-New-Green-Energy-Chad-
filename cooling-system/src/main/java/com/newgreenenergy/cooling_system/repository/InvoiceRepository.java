package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByClientId(Long clientId);

    List<Invoice> findByStatus(com.newgreenenergy.cooling_system.model.InvoiceStatus status);

    java.util.Optional<Invoice> findByInterventionId(Long interventionId);
}
