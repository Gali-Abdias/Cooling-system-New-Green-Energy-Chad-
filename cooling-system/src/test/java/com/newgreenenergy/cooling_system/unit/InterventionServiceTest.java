package com.newgreenenergy.cooling_system.unit;

import com.newgreenenergy.cooling_system.model.*;
import com.newgreenenergy.cooling_system.repository.ClientRepository;
import com.newgreenenergy.cooling_system.repository.ExpenseRepository;
import com.newgreenenergy.cooling_system.repository.InterventionRepository;
import com.newgreenenergy.cooling_system.repository.InvoiceRepository;
import com.newgreenenergy.cooling_system.service.BillingService;
import com.newgreenenergy.cooling_system.service.ClientService;
import com.newgreenenergy.cooling_system.service.InterventionService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Unit / white-box tests for InterventionService. */
@ExtendWith(MockitoExtension.class)
class InterventionServiceTest {

static Intervention intervention(Long id, String title) {
    Intervention i = new Intervention();
    i.setId(id);
    i.setTitle(title);
    Client c = new Client();
    c.setId(10L);
    c.setName("ACME");
    i.setClient(c);
    i.setStatus(InterventionStatus.PENDING);
    return i;
}

    @Mock InterventionRepository interventionRepository;
    @Mock InvoiceRepository invoiceRepository;
    @InjectMocks InterventionService service;

    @Test
    void UT023_createIntervention_autoGeneratesIssuedInvoice() {
        Intervention in = intervention(1L, "AC repair");
        when(interventionRepository.save(in)).thenReturn(in);

        LocalDateTime before = LocalDateTime.now();
        service.createIntervention(in);

        ArgumentCaptor<Invoice> inv = ArgumentCaptor.forClass(Invoice.class);
        verify(invoiceRepository).save(inv.capture());
        Invoice invoice = inv.getValue();
        assertEquals(InvoiceStatus.ISSUED, invoice.getStatus());
        assertEquals(0, invoice.getTotalAmount().compareTo(BigDecimal.ZERO));
        assertSame(in, invoice.getIntervention());
        assertSame(in.getClient(), invoice.getClient());
        assertFalse(invoice.getDueDate().isBefore(before.plusDays(30)));
        assertTrue(invoice.getNotes().contains("AC repair"));
    }

    @Test
    void UT024_createIntervention_invoiceFailure_interventionStillReturned() {
        Intervention in = intervention(1L, "AC repair");
        when(interventionRepository.save(in)).thenReturn(in);
        when(invoiceRepository.save(any())).thenThrow(new RuntimeException("DB error"));

        assertSame(in, assertDoesNotThrow(() -> service.createIntervention(in)));
    }

    @Test
    void UT025_updateIntervention_cancelled_cancelsLinkedInvoice() {
        Intervention stored = intervention(1L, "AC repair");
        Invoice invoice = new Invoice();
        invoice.setStatus(InvoiceStatus.ISSUED);
        when(interventionRepository.findById(1L)).thenReturn(Optional.of(stored));
        when(invoiceRepository.findByInterventionId(1L)).thenReturn(Optional.of(invoice));
        when(interventionRepository.save(any())).thenAnswer(a -> a.getArgument(0));
        Intervention details = intervention(1L, "AC repair");
        details.setStatus(InterventionStatus.CANCELLED);

        service.updateIntervention(1L, details);

        assertEquals(InvoiceStatus.CANCELLED, invoice.getStatus());
        verify(invoiceRepository).save(invoice);
    }

    @Test
    void UT026_updateIntervention_cancelledWithoutInvoice_noInvoiceSaved() {
        when(interventionRepository.findById(1L)).thenReturn(Optional.of(intervention(1L, "x")));
        when(invoiceRepository.findByInterventionId(1L)).thenReturn(Optional.empty());
        when(interventionRepository.save(any())).thenAnswer(a -> a.getArgument(0));
        Intervention details = intervention(1L, "x");
        details.setStatus(InterventionStatus.CANCELLED);

        service.updateIntervention(1L, details);

        verify(invoiceRepository, never()).save(any());
    }

    @Test
    void UT027_updateIntervention_completed_invoiceNotTouched() {
        when(interventionRepository.findById(1L)).thenReturn(Optional.of(intervention(1L, "x")));
        when(interventionRepository.save(any())).thenAnswer(a -> a.getArgument(0));
        Intervention details = intervention(1L, "x updated");
        details.setStatus(InterventionStatus.COMPLETED);
        details.setPriority(InterventionPriority.HIGH);

        Intervention result = service.updateIntervention(1L, details);

        assertEquals(InterventionStatus.COMPLETED, result.getStatus());
        assertEquals(InterventionPriority.HIGH, result.getPriority());
        assertEquals("x updated", result.getTitle());
        verifyNoInteractions(invoiceRepository);
    }

    @Test
    void UT028_updateIntervention_notFound_throwsException() {
        when(interventionRepository.findById(5L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.updateIntervention(5L, new Intervention()));
    }
}
