package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TechnicianRepository extends JpaRepository<Technician, Long> {
}
