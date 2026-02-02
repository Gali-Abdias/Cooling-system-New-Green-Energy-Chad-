package com.newgreenenergy.cooling_system.controller;

import com.newgreenenergy.cooling_system.model.Technician;
import com.newgreenenergy.cooling_system.model.TimeSheet;
import com.newgreenenergy.cooling_system.service.TechnicianService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/technicians")
@CrossOrigin(origins = "*")
public class TechnicianController {

    @Autowired
    private TechnicianService technicianService;

    @GetMapping
    public List<Technician> getAllTechnicians() {
        return technicianService.getAllTechnicians();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Technician> getTechnicianById(@PathVariable Long id) {
        return technicianService.getTechnicianById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Technician createTechnician(@RequestBody Technician technician) {
        return technicianService.createTechnician(technician);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Technician> updateTechnician(@PathVariable Long id, @RequestBody Technician technician) {
        try {
            return ResponseEntity.ok(technicianService.updateTechnician(id, technician));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTechnician(@PathVariable Long id) {
        technicianService.deleteTechnician(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/timesheet")
    public TimeSheet logTime(@PathVariable Long id, @RequestBody TimeSheet timeSheet) {
        // Ensure technician is set correctly based on path variable if needed,
        // but typically request body should handle it or we set it here.
        // For simplicity assuming body has full info or just saving as is.
        // To be safe let's set technician from ID:
        Technician t = new Technician();
        t.setId(id);
        timeSheet.setTechnician(t);
        return technicianService.logTime(timeSheet);
    }

    @GetMapping("/{id}/timesheets")
    public List<TimeSheet> getTechnicianTimeSheets(@PathVariable Long id) {
        return technicianService.getTechnicianTimeSheets(id);
    }
}
