package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Intervention;
import com.newgreenenergy.cooling_system.model.Invoice;
import com.newgreenenergy.cooling_system.model.InvoiceStatus;
import com.newgreenenergy.cooling_system.model.InterventionStatus;
import com.newgreenenergy.cooling_system.repository.InterventionRepository;
import com.newgreenenergy.cooling_system.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class InterventionService {

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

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
        // Save the intervention first
        Intervention saved = interventionRepository.save(intervention);

        // Auto-generate an invoice for this intervention
        try {
            Invoice invoice = new Invoice();
            invoice.setClient(saved.getClient());
            invoice.setIntervention(saved);
            invoice.setIssuedDate(LocalDateTime.now());
            invoice.setDueDate(LocalDateTime.now().plusDays(30));
            invoice.setTotalAmount(new BigDecimal("0.00")); // Default amount, must be updated by frontend or manager
            invoice.setStatus(InvoiceStatus.ISSUED);
            invoice.setNotes("Auto-generated invoice for: " + saved.getTitle());
            invoiceRepository.save(invoice);
        } catch (Exception e) {
            // Log but don't fail the intervention creation if invoice generation fails
            System.err.println("Warning: Could not auto-generate invoice for intervention " + saved.getId() + ": " + e.getMessage());
        }

        return saved;
    }

    // D-10: one transaction so the cancelled invoice is not overwritten by the
    // stale copy cascaded from the intervention when it is saved
    @org.springframework.transaction.annotation.Transactional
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

                    // If intervention is cancelled, cancel the associated invoice
                    if (details.getStatus() == InterventionStatus.CANCELLED) {
                        invoiceRepository.findByInterventionId(id).ifPresent(invoice -> {
                            invoice.setStatus(InvoiceStatus.CANCELLED);
                            invoiceRepository.save(invoice);
                        });
                    }

                    return interventionRepository.save(intervention);
                })
                .orElseThrow(() -> new RuntimeException("Intervention not found with id " + id));
    }

    public void deleteIntervention(Long id) {
        interventionRepository.deleteById(id);
    }

    public void deleteInterventions(List<Long> ids) {
        interventionRepository.deleteAllById(ids);
    }
}
