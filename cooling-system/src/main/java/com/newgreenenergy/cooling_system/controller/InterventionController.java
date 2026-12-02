package com.newgreenenergy.cooling_system.controller;

import com.newgreenenergy.cooling_system.model.Intervention;
import com.newgreenenergy.cooling_system.service.InterventionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interventions")
@CrossOrigin(origins = "*")
public class InterventionController {

    @Autowired
    private InterventionService interventionService;

    @GetMapping
    public List<Intervention> getAllInterventions() {
        return interventionService.getAllInterventions();
    }

    @GetMapping("/client/{clientId}")
    public List<Intervention> getInterventionsByClientId(@PathVariable Long clientId) {
        return interventionService.getInterventionsByClientId(clientId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Intervention> getInterventionById(@PathVariable Long id) {
        return interventionService.getInterventionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Intervention> createIntervention(@RequestBody Intervention intervention) {
        if (endsBeforeStart(intervention)) {
            return ResponseEntity.badRequest().header("X-Error-Reason", "Scheduled end is before scheduled start").build();
        }
        return ResponseEntity.ok(interventionService.createIntervention(intervention));
    }

    // D-06: an intervention cannot end before it starts
    private static boolean endsBeforeStart(Intervention i) {
        return i.getScheduledStart() != null && i.getScheduledEnd() != null
                && i.getScheduledEnd().isBefore(i.getScheduledStart());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Intervention> updateIntervention(@PathVariable Long id,
            @RequestBody Intervention intervention) {
        if (endsBeforeStart(intervention)) {
            return ResponseEntity.badRequest().header("X-Error-Reason", "Scheduled end is before scheduled start").build();
        }
        try {
            return ResponseEntity.ok(interventionService.updateIntervention(id, intervention));
        } catch (RuntimeException e) {
            System.err.println("Backend Exception caught during PUT /interventions/" + id + ": " + e.getMessage());
            // D-07: unknown id is "not found", not "bad request"
            if (e.getMessage() != null && e.getMessage().startsWith("Intervention not found")) {
                return ResponseEntity.notFound().build();
            }
            e.printStackTrace();
            return ResponseEntity.badRequest().header("X-Error-Reason", e.getMessage() != null ? e.getMessage().replace('\n', ' ') : "Unknown Error").build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIntervention(@PathVariable Long id) {
        interventionService.deleteIntervention(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/batch")
    public ResponseEntity<Void> deleteInterventions(@RequestBody List<Long> ids) {
        interventionService.deleteInterventions(ids);
        return ResponseEntity.ok().build();
    }
}
