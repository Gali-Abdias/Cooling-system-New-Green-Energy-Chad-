package com.newgreenenergy.cooling_system.integration;

import com.newgreenenergy.cooling_system.ApiTestBase;
import com.newgreenenergy.cooling_system.model.*;
import com.newgreenenergy.cooling_system.repository.*;
import com.newgreenenergy.cooling_system.service.InterventionService;
import com.newgreenenergy.cooling_system.service.PasswordResetService;
import com.newgreenenergy.cooling_system.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;

/**
 * Integration tests, executed bottom-up:
 *   Level 1  Repository  <-> Database (H2)
 *   Level 2  Service     <-> Repository <-> Database
 *   Level 3  Service     <-> EmailService interface (stubbed)
 *   Level 4  REST Controller <-> Service <-> Database (real HTTP + JSON)
 */
class IntegrationTest extends ApiTestBase {

    @Autowired UserRepository userRepository;
    @Autowired ClientRepository clientRepository;
    @Autowired InterventionRepository interventionRepository;
    @Autowired InvoiceRepository invoiceRepository;
    @Autowired SparePartRepository sparePartRepository;
    @Autowired PasswordResetTokenRepository tokenRepository;
    @Autowired UserService userService;
    @Autowired InterventionService interventionService;
    @Autowired PasswordResetService passwordResetService;
    @Autowired PasswordEncoder passwordEncoder;

    private Client savedClient(String name) {
        Client c = new Client();
        c.setName(name);
        c.setType(ClientType.RESIDENTIAL);
        return clientRepository.save(c);
    }

    private Intervention newIntervention(Client c, String title) {
        Intervention i = new Intervention();
        i.setClient(c);
        i.setTitle(title);
        i.setStatus(InterventionStatus.PENDING);
        i.setScheduledStart(LocalDateTime.of(2026, 12, 10, 8, 0));
        i.setScheduledEnd(LocalDateTime.of(2026, 12, 10, 9, 0));
        return i;
    }

    private User newUser(String username, UserRole role) {
        User u = new User();
        u.setUsername(username);
        u.setPassword("secret1");
        u.setFullName("IT " + username);
        u.setEmail(username + "@test.td");
        u.setRole(role);
        return u;
    }

    // ---------- Level 1: Repository <-> Database ----------

    @Test
    void IT001_userRepository_findByUsernameOrEmail_matchesEmail() {
        String u = "it_" + uid();
        userRepository.save(newUser(u, UserRole.TECHNICIAN));
        assertTrue(userRepository.findByUsernameOrEmail(u + "@test.td", u + "@test.td").isPresent());
    }

    @Test
    void IT002_clientRepository_searchIgnoresCase() {
        String tag = uid();
        savedClient("Supermarket " + tag.toUpperCase());
        assertEquals(1, clientRepository.findByNameContainingIgnoreCase("supermarket " + tag.toLowerCase()).size());
    }

    @Test
    void IT003_invoiceRepository_findByInterventionId() {
        Client c = savedClient("Inv " + uid());
        Intervention i = interventionRepository.save(newIntervention(c, "x"));
        Invoice inv = new Invoice();
        inv.setClient(c);
        inv.setIntervention(i);
        inv.setStatus(InvoiceStatus.DRAFT);
        inv.setTotalAmount(BigDecimal.TEN);
        invoiceRepository.save(inv);

        assertEquals(InvoiceStatus.DRAFT, invoiceRepository.findByInterventionId(i.getId()).orElseThrow().getStatus());
    }

    @Test
    void IT004_sparePartRepository_quantityLessThan_isStrict() {
        String tag = uid();
        for (int q : new int[]{2, 3}) {
            SparePart p = new SparePart();
            p.setName("Fan-" + tag + "-" + q);
            p.setSku("IT-" + tag + "-" + q);
            p.setQuantityInStock(q);
            sparePartRepository.save(p);
        }
        long matches = sparePartRepository.findByQuantityInStockLessThan(3).stream()
                .filter(p -> p.getName().contains(tag)).count();
        assertEquals(1, matches);
    }

    // ---------- Level 2: Service <-> Repository <-> Database ----------

    @Test
    void IT005_userService_createClientUser_persistsLinkedClientRow() {
        String u = "itc_" + uid();
        userService.createUser(newUser(u, UserRole.CLIENT));

        Client c = clientRepository.findByNameContainingIgnoreCase("IT " + u).get(0);
        assertNotNull(c.getId(), "client row must be persisted by cascade");
        assertEquals(c.getId(), userRepository.findByUsername(u).orElseThrow().getClient().getId(),
                "user row must reference the same client row");
    }

    @Test
    void IT006_interventionService_create_persistsInvoiceLinkedToInterventionAndClient() {
        Client c = savedClient("ItvSvc " + uid());
        Intervention i = interventionService.createIntervention(newIntervention(c, "Gas refill"));

        Invoice inv = invoiceRepository.findByInterventionId(i.getId()).orElseThrow();
        assertEquals(c.getId(), inv.getClient().getId());
        assertEquals(InvoiceStatus.ISSUED, inv.getStatus());
    }

    @Test
    void IT007_interventionService_cancel_updatesInvoiceRowInDatabase() {
        Client c = savedClient("Cancel " + uid());
        Intervention i = interventionService.createIntervention(newIntervention(c, "Cancel me"));
        Intervention details = newIntervention(c, "Cancel me");
        details.setStatus(InterventionStatus.CANCELLED);

        interventionService.updateIntervention(i.getId(), details);

        assertEquals(InvoiceStatus.CANCELLED, invoiceRepository.findByInterventionId(i.getId()).orElseThrow().getStatus());
    }

    @Test
    void IT008_passwordReset_requestedTwice_keepsSingleTokenRow() {
        String u = "itp_" + uid();
        User user = userService.createUser(newUser(u, UserRole.CLIENT));
        passwordResetService.processForgotPassword(u + "@test.td");
        String first = tokenRepository.findByUser(user).orElseThrow().getToken();
        passwordResetService.processForgotPassword(u + "@test.td");

        long rows = tokenRepository.findAll().stream().filter(t -> t.getUser().getId().equals(user.getId())).count();
        assertEquals(1, rows);
        assertNotEquals(first, tokenRepository.findByUser(user).orElseThrow().getToken());
    }

    @Test
    void IT009_passwordReset_updatePassword_storesBCryptHashAndDeletesToken() {
        String u = "itr_" + uid();
        User user = userService.createUser(newUser(u, UserRole.CLIENT));
        passwordResetService.processForgotPassword(u + "@test.td");
        String token = tokenRepository.findByUser(user).orElseThrow().getToken();

        assertTrue(passwordResetService.updatePassword(token, "brandNew9"));

        String hash = userRepository.findByUsername(u).orElseThrow().getPassword();
        assertTrue(hash.startsWith("$2a$"), "password must be stored as a BCrypt hash");
        assertTrue(passwordEncoder.matches("brandNew9", hash));
        assertTrue(tokenRepository.findByToken(token).isEmpty());
    }

    @Test
    void IT010_dataSeeder_createsAdminWithBCryptPasswordAtStartup() {
        User admin = userRepository.findByUsername("admin").orElseThrow();
        assertEquals(UserRole.ADMIN, admin.getRole());
        assertTrue(passwordEncoder.matches("admin123", admin.getPassword()));
    }

    // ---------- Level 3: Service <-> EmailService interface ----------

    @Test
    void IT011_createStaffUser_callsEmailServiceWithWelcomeEmail() {
        String u = "its_" + uid();
        userService.createUser(newUser(u, UserRole.TECHNICIAN));
        verify(emailService).sendWelcomeEmail(eq(u + "@test.td"), eq("IT " + u), eq(u), eq("secret1"), eq("TECHNICIAN"));
    }

    // ---------- Level 4: REST Controller <-> Service <-> Database ----------

    @Test
    void IT012_clientApi_postThenGet_jsonRoundTripPreservesFields() {
        HttpResponse<String> created = post("/api/clients",
                "{\"name\":\"Round Trip\",\"type\":\"COMMERCIAL\",\"email\":\"rt@test.td\",\"phone\":\"+23561000000\","
                        + "\"address\":\"Farcha\",\"notes\":\"2 split units\"}");
        Map<String, Object> got = obj(get("/api/clients/" + id(created)));
        assertEquals("Round Trip", got.get("name"));
        assertEquals("COMMERCIAL", got.get("type"));
        assertEquals("+23561000000", got.get("phone"));
        assertEquals("2 split units", got.get("notes"));
    }

    @Test
    void IT013_userApi_clientUserWithBidirectionalLink_serialisesWithoutRecursion() {
        String u = "itj_" + uid();
        assertEquals(201, signup(u, "secret1", "CLIENT").statusCode());
        long userId = userRepository.findByUsername(u).orElseThrow().getId();

        HttpResponse<String> r = get("/api/users/" + userId);
        assertEquals(200, r.statusCode());
        assertNotNull(obj(r).get("client"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void IT014_interventionApi_returnsClientAndIsoDates() {
        long c = createClient("Json client " + uid());
        long i = createIntervention(c, "Json itv", "2026-12-11T08:30:00", "2026-12-11T09:30:00");

        Map<String, Object> got = obj(get("/api/interventions/" + i));
        assertEquals(c, ((Number) ((Map<String, Object>) got.get("client")).get("id")).longValue());
        assertEquals("2026-12-11T08:30:00", got.get("scheduledStart"));
    }

    @Test
    void IT015_clientApi_deleteClientWithInterventionsAndInvoices_cascades() {
        long c = createClient("Cascade " + uid());
        long i = createIntervention(c, "Cascade itv", "2026-12-12T08:00:00", "2026-12-12T09:00:00");

        HttpResponse<String> r = delete("/api/clients/" + c);
        assertEquals(200, r.statusCode(), "deleting a client with history failed: " + r.statusCode() + " " + r.body());
        assertTrue(interventionRepository.findById(i).isEmpty());
        assertTrue(invoiceRepository.findByInterventionId(i).isEmpty());
    }

    @Test
    void IT016_interventionApi_deleteInterventionWithInvoice_removesInvoice() {
        long c = createClient("DelItv " + uid());
        long i = createIntervention(c, "Del itv", "2026-12-13T08:00:00", "2026-12-13T09:00:00");

        assertEquals(200, delete("/api/interventions/" + i).statusCode());
        assertTrue(invoiceRepository.findByInterventionId(i).isEmpty());
    }

    @Test
    void IT017_corsPreflightFromFrontendOrigin_isAllowed() throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/clients"))
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                .header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type")
                .build();
        HttpResponse<String> r = HTTP.send(req, HttpResponse.BodyHandlers.ofString());
        assertEquals(200, r.statusCode());
        assertTrue(r.headers().firstValue("Access-Control-Allow-Origin").isPresent());
    }
}
