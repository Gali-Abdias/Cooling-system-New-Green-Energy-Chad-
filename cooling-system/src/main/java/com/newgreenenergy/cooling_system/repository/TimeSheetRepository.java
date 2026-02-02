package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.TimeSheet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimeSheetRepository extends JpaRepository<TimeSheet, Long> {
    List<TimeSheet> findByTechnicianId(Long technicianId);
}
