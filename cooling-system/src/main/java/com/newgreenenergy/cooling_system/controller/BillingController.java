package com.newgreenenergy.cooling_system.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.newgreenenergy.cooling_system.model.Expense;
import com.newgreenenergy.cooling_system.model.Invoice;
import com.newgreenenergy.cooling_system.service.BillingService;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "*")
public class BillingController {

    @Autowired
    private BillingService billingService;

    // Invoices
    @GetMapping("/invoices")
    public List<Invoice> getAllInvoices() {
        return billingService.getAllInvoices();
    }

    @GetMapping("/invoices/client/{clientId}")
    public List<Invoice> getInvoicesByClientId(@PathVariable Long clientId) {
        return billingService.getInvoicesByClientId(clientId);
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<Invoice> getInvoiceById(@PathVariable Long id) {
        return billingService.getInvoiceById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/invoices")
    public ResponseEntity<Invoice> createInvoice(@RequestBody Invoice invoice) {
        if (isNegative(invoice)) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(billingService.createInvoice(invoice));
    }

    // D-08: invoice amounts can never be negative
    private static boolean isNegative(Invoice invoice) {
        return invoice.getTotalAmount() != null && invoice.getTotalAmount().signum() < 0;
    }

    @PutMapping("/invoices/{id}")
    public ResponseEntity<Invoice> updateInvoice(@PathVariable Long id, @RequestBody Invoice invoice) {
        if (isNegative(invoice)) {
            return ResponseEntity.badRequest().build();
        }
        try {
            return ResponseEntity.ok(billingService.updateInvoice(id, invoice));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/invoices/{id}")
    public ResponseEntity<Void> deleteInvoice(@PathVariable Long id) {
        billingService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // Generate invoices for interventions that don't have one
    @PostMapping("/invoices/generate")
    public ResponseEntity<String> generateMissingInvoices() {
        int count = billingService.generateMissingInvoices();
        return ResponseEntity.ok("Generated " + count + " invoice(s) for existing interventions.");
    }

    // Expenses
    @GetMapping("/expenses")
    public List<Expense> getAllExpenses() {
        return billingService.getAllExpenses();
    }

    @PostMapping("/expenses")
    public Expense createExpense(@RequestBody Expense expense) {
        return billingService.createExpense(expense);
    }
}
