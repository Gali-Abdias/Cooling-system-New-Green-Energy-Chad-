package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.Invoice;
import com.newgreenenergy.cooling_system.model.Expense;
import com.newgreenenergy.cooling_system.repository.InvoiceRepository;
import com.newgreenenergy.cooling_system.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BillingService {

    @Autowired
    private InvoiceRepository invoiceRepository;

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

    // Expense Methods
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense createExpense(Expense expense) {
        return expenseRepository.save(expense);
    }
}
