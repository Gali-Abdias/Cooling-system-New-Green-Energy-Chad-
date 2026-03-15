package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Invoice;
import com.newgreenenergy.cooling_system.model.InvoiceStatus;
import com.newgreenenergy.cooling_system.model.Intervention;
import com.newgreenenergy.cooling_system.model.Expense;
import com.newgreenenergy.cooling_system.repository.InvoiceRepository;
import com.newgreenenergy.cooling_system.repository.InterventionRepository;
import com.newgreenenergy.cooling_system.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BillingService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    // Invoice Methods
    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public List<Invoice> getInvoicesByClientId(Long clientId) {
        return invoiceRepository.findByClientId(clientId);
    }

    public Optional<Invoice> getInvoiceById(Long id) {
        return invoiceRepository.findById(id);
    }

    public Invoice createInvoice(Invoice invoice) {
        return invoiceRepository.save(invoice);
    }

    public Invoice updateInvoice(Long id, Invoice details) {
        return invoiceRepository.findById(id)
                .map(inv -> {
                    inv.setIssuedDate(details.getIssuedDate());
                    inv.setDueDate(details.getDueDate());
                    inv.setTotalAmount(details.getTotalAmount());
                    inv.setStatus(details.getStatus());
                    inv.setNotes(details.getNotes());
                    return invoiceRepository.save(inv);
                })
                .orElseThrow(() -> new RuntimeException("Invoice not found with id " + id));
    }

    public void deleteInvoice(Long id) {
        invoiceRepository.deleteById(id);
    }

    // Generate invoices for interventions that don't have one yet
    public int generateMissingInvoices() {
        List<Intervention> allInterventions = interventionRepository.findAll();
        int count = 0;
        for (Intervention intervention : allInterventions) {
            Optional<Invoice> existing = invoiceRepository.findByInterventionId(intervention.getId());
            if (existing.isEmpty()) {
                Invoice invoice = new Invoice();
                invoice.setClient(intervention.getClient());
                invoice.setIntervention(intervention);
                invoice.setIssuedDate(LocalDateTime.now());
                invoice.setDueDate(LocalDateTime.now().plusDays(30));
                invoice.setTotalAmount(new BigDecimal("100.00"));
                invoice.setStatus(InvoiceStatus.ISSUED);
                invoice.setNotes("Invoice for: " + intervention.getTitle());
                invoiceRepository.save(invoice);
                count++;
            }
        }
        return count;
    }

    // Expense Methods
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense createExpense(Expense expense) {
        return expenseRepository.save(expense);
    }
}
