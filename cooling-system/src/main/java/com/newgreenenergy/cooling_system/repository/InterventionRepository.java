package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.Intervention;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterventionRepository extends JpaRepository<Intervention, Long> {
    List<Intervention> findByClientId(Long clientId);

    List<Intervention> findByTechnicianId(Long technicianId);
}
