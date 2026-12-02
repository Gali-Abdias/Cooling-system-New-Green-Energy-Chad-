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

/** Unit / white-box tests for BillingService. */
@ExtendWith(MockitoExtension.class)
class BillingServiceTest {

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

    @Mock InvoiceRepository invoiceRepository;
    @Mock InterventionRepository interventionRepository;
    @Mock ExpenseRepository expenseRepository;
    @InjectMocks BillingService service;

    @Test
    void UT029_generateMissingInvoices_onlyForInterventionsWithoutInvoice() {
        when(interventionRepository.findAll()).thenReturn(List.of(
                intervention(1L, "a"), intervention(2L, "b"), intervention(3L, "c")));
        when(invoiceRepository.findByInterventionId(1L)).thenReturn(Optional.of(new Invoice()));
        when(invoiceRepository.findByInterventionId(2L)).thenReturn(Optional.empty());
        when(invoiceRepository.findByInterventionId(3L)).thenReturn(Optional.empty());

        assertEquals(2, service.generateMissingInvoices());
        verify(invoiceRepository, times(2)).save(any(Invoice.class));
    }

    @Test
    void UT030_generateMissingInvoices_noInterventions_returnsZero() {
        when(interventionRepository.findAll()).thenReturn(List.of());

        assertEquals(0, service.generateMissingInvoices());
        verify(invoiceRepository, never()).save(any());
    }

    @Test
    void UT031_updateInvoice_found_copiesAllFields() {
        Invoice stored = new Invoice();
        stored.setStatus(InvoiceStatus.ISSUED);
        when(invoiceRepository.findById(7L)).thenReturn(Optional.of(stored));
        when(invoiceRepository.save(any())).thenAnswer(a -> a.getArgument(0));
        Invoice details = new Invoice();
        details.setStatus(InvoiceStatus.PAID);
        details.setTotalAmount(new BigDecimal("150000"));
        details.setNotes("paid cash");

        Invoice result = service.updateInvoice(7L, details);

        assertEquals(InvoiceStatus.PAID, result.getStatus());
        assertEquals(new BigDecimal("150000"), result.getTotalAmount());
        assertEquals("paid cash", result.getNotes());
    }

    @Test
    void UT032_updateInvoice_notFound_throwsException() {
        when(invoiceRepository.findById(7L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.updateInvoice(7L, new Invoice()));
    }
}
