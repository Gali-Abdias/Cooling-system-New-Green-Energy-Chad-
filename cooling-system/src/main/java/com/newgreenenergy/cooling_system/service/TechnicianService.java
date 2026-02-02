package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Technician;
import com.newgreenenergy.cooling_system.model.TimeSheet;
import com.newgreenenergy.cooling_system.repository.TechnicianRepository;
import com.newgreenenergy.cooling_system.repository.TimeSheetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TechnicianService {

    @Autowired
    private TechnicianRepository technicianRepository;

    @Autowired
    private TimeSheetRepository timeSheetRepository;

    public List<Technician> getAllTechnicians() {
        return technicianRepository.findAll();
    }

    public Optional<Technician> getTechnicianById(Long id) {
        return technicianRepository.findById(id);
    }

    public Technician createTechnician(Technician technician) {
        return technicianRepository.save(technician);
    }

    public Technician updateTechnician(Long id, Technician details) {
        return technicianRepository.findById(id)
                .map(tech -> {
                    tech.setName(details.getName());
                    tech.setEmail(details.getEmail());
                    tech.setPhone(details.getPhone());
                    tech.setStatus(details.getStatus());
                    tech.setLatitude(details.getLatitude());
                    tech.setLongitude(details.getLongitude());
                    return technicianRepository.save(tech);
                })
                .orElseThrow(() -> new RuntimeException("Technician not found with id " + id));
    }

    public void deleteTechnician(Long id) {
        technicianRepository.deleteById(id);
    }

    public TimeSheet logTime(TimeSheet timeSheet) {
        return timeSheetRepository.save(timeSheet);
    }

    public List<TimeSheet> getTechnicianTimeSheets(Long technicianId) {
        return timeSheetRepository.findByTechnicianId(technicianId);
    }
}
