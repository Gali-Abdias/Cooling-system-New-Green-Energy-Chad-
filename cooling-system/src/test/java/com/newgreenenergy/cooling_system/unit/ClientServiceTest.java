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

/** Unit / white-box tests for ClientService. */
@ExtendWith(MockitoExtension.class)
class ClientServiceTest {

    @Mock ClientRepository clientRepository;
    @InjectMocks ClientService service;

    @Test
    void UT033_updateClient_notFound_throwsException() {
        when(clientRepository.findById(3L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.updateClient(3L, new Client()));
        assertTrue(ex.getMessage().contains("Client not found"));
    }

    @Test
    void UT034_updateClient_found_copiesFields() {
        Client stored = new Client();
        stored.setName("Old");
        when(clientRepository.findById(3L)).thenReturn(Optional.of(stored));
        when(clientRepository.save(any())).thenAnswer(a -> a.getArgument(0));
        Client details = new Client();
        details.setName("New Name");
        details.setType(ClientType.COMMERCIAL);
        details.setEmail("new@test.td");

        Client result = service.updateClient(3L, details);

        assertEquals("New Name", result.getName());
        assertEquals(ClientType.COMMERCIAL, result.getType());
        assertEquals("new@test.td", result.getEmail());
    }
}
