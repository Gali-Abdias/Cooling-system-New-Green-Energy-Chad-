package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Intervention;
import com.newgreenenergy.cooling_system.repository.InterventionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InterventionService {

    @Autowired
    private InterventionRepository interventionRepository;

    public List<Intervention> getAllInterventions() {
        return interventionRepository.findAll();
    }

    public List<Intervention> getInterventionsByClientId(Long clientId) {
        return interventionRepository.findByClientId(clientId);
    }

    public Optional<Intervention> getInterventionById(Long id) {
        return interventionRepository.findById(id);
    }

    public Intervention createIntervention(Intervention intervention) {
        return interventionRepository.save(intervention);
    }

    public Intervention updateIntervention(Long id, Intervention details) {
        return interventionRepository.findById(id)
                .map(intervention -> {
                    intervention.setTitle(details.getTitle());
                    intervention.setDescription(details.getDescription());
                    intervention.setScheduledStart(details.getScheduledStart());
                    intervention.setScheduledEnd(details.getScheduledEnd());
                    intervention.setStatus(details.getStatus());
                    intervention.setPriority(details.getPriority());
                    intervention.setLocation(details.getLocation());
                    intervention.setTechnician(details.getTechnician()); // Allow re-assigning
                    return interventionRepository.save(intervention);
                })
                .orElseThrow(() -> new RuntimeException("Intervention not found with id " + id));
    }

    public void deleteIntervention(Long id) {
        interventionRepository.deleteById(id);
    }
}
