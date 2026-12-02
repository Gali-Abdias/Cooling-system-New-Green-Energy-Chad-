package com.newgreenenergy.cooling_system.system;

import com.newgreenenergy.cooling_system.ApiTestBase;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Automated system-level tests: complete end-to-end business workflows through the
 * public REST API, plus measured non-functional checks (performance, reliability).
 * Manual UI system tests (web + Android) are recorded separately in the test sheet.
 */
class SystemApiTest extends ApiTestBase {

    @Test
    @SuppressWarnings("unchecked")
    void ST001_endToEnd_clientSignupToPaidInvoice() {
        // 1. A new customer registers and logs in
        String u = "e2e_" + uid();
        assertEquals(201, signup(u, "secret1", "CLIENT").statusCode());
        Map<String, Object> client = (Map<String, Object>) obj(login(u, "secret1")).get("client");
        long clientId = ((Number) client.get("id")).longValue();

        // 2. Staff logs in and schedules an intervention for that customer
        assertEquals(200, login("admin", "admin123").statusCode());
        long itv = createIntervention(clientId, "Install split AC", "2026-12-14T08:00:00", "2026-12-14T12:00:00");

        // 3. Technician completes the job
        HttpResponse<String> done = put("/api/interventions/" + itv,
                interventionJson(clientId, "Install split AC", "2026-12-14T08:00:00", "2026-12-14T12:00:00", "COMPLETED"));
        assertEquals("COMPLETED", obj(done).get("status"));

        // 4. Manager prices and marks the auto-generated invoice as paid
        List<Object> invoices = list(get("/api/billing/invoices/client/" + clientId));
        assertEquals(1, invoices.size());
        long invId = ((Number) ((Map<String, Object>) invoices.get(0)).get("id")).longValue();
        assertEquals(200, put("/api/billing/invoices/" + invId,
                "{\"totalAmount\":350000,\"status\":\"PAID\",\"notes\":\"Paid by mobile money\"}").statusCode());

        // 5. The customer sees the paid invoice and the completed intervention
        Map<String, Object> inv = (Map<String, Object>) list(get("/api/billing/invoices/client/" + clientId)).get(0);
        assertEquals("PAID", inv.get("status"));
        assertEquals(350000.0, ((Number) inv.get("totalAmount")).doubleValue());
        Map<String, Object> myItv = (Map<String, Object>) list(get("/api/interventions/client/" + clientId)).get(0);
        assertEquals("COMPLETED", myItv.get("status"));
    }

    @Test
    void ST002_endToEnd_forgotPasswordThenLoginWithNewPassword() {
        String u = "e2epw_" + uid();
        signup(u, "oldPass1", "CLIENT");
        assertEquals(200, post("/api/auth/forgot-password", "{\"email\":\"" + u + "@test.td\"}").statusCode());
        // token is delivered by e-mail in production; here we read the link the mail service received
        org.mockito.ArgumentCaptor<String> body = org.mockito.ArgumentCaptor.forClass(String.class);
        org.mockito.Mockito.verify(emailService).sendHtmlEmail(org.mockito.ArgumentMatchers.eq(u + "@test.td"),
                org.mockito.ArgumentMatchers.anyString(), body.capture());
        String html = body.getValue();
        int start = html.indexOf("/reset-password/") + "/reset-password/".length();
        String token = html.substring(start, html.indexOf('"', start));

        assertEquals(200, post("/api/auth/reset-password", "{\"token\":\"" + token + "\",\"password\":\"newPass9\"}").statusCode());
        assertEquals(200, login(u, "newPass9").statusCode());
    }

    @Test
    void ST003_endToEnd_staffManagesClientLifecycle() {
        long c = createClient("Lifecycle " + uid());
        assertEquals(200, put("/api/clients/" + c,
                "{\"name\":\"Lifecycle Renamed\",\"type\":\"RESIDENTIAL\",\"phone\":\"+23562000000\"}").statusCode());
        assertEquals("Lifecycle Renamed", obj(get("/api/clients/" + c)).get("name"));
        assertEquals(200, delete("/api/clients/" + c).statusCode());
        assertEquals(404, get("/api/clients/" + c).statusCode());
    }

    // ---------- Non-functional: performance ----------

    private long[] timeRequests(int n, Runnable request) {
        long[] ms = new long[n];
        for (int k = 0; k < n; k++) {
            long t0 = System.nanoTime();
            request.run();
            ms[k] = (System.nanoTime() - t0) / 1_000_000;
        }
        Arrays.sort(ms);
        return ms;
    }

    private void record(String line) {
        System.out.println("[PERF] " + line);
        try {
            Path p = Path.of("target", "perf-results.txt");
            Files.writeString(p, line + System.lineSeparator(), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException ignored) { }
    }

    @Test
    void ST004_performance_login_100Requests_p95Under1000ms() {
        login("admin", "admin123"); // warm-up
        long[] ms = timeRequests(100, () -> assertEquals(200, login("admin", "admin123").statusCode()));
        double avg = Arrays.stream(ms).average().orElse(0);
        long p95 = ms[94];
        record(String.format("ST-004 login x100: avg=%.1f ms, p95=%d ms, max=%d ms", avg, p95, ms[99]));
        assertTrue(p95 < 1000, "p95 login time " + p95 + " ms");
    }

    @Test
    void ST005_performance_listClients_with200Clients_p95Under500ms() {
        for (int k = 0; k < 200; k++) createClient("Perf " + uid());
        get("/api/clients"); // warm-up
        long[] ms = timeRequests(100, () -> assertEquals(200, get("/api/clients").statusCode()));
        double avg = Arrays.stream(ms).average().orElse(0);
        long p95 = ms[94];
        record(String.format("ST-005 GET /api/clients (>=200 rows) x100: avg=%.1f ms, p95=%d ms, max=%d ms", avg, p95, ms[99]));
        assertTrue(p95 < 500, "p95 list time " + p95 + " ms");
    }

    // ---------- Non-functional: security ----------

    @Test
    void ST007_security_unauthenticatedRequestToUserList_isRejected() {
        // No login, no token, no session: an anonymous caller asks for every user account
        int status = get("/api/users").statusCode();
        assertTrue(status == 401 || status == 403,
                "anonymous caller can read all user accounts (HTTP " + status + ")");
    }

    // ---------- Non-functional: reliability / robustness ----------

    @Test
    void ST006_reliability_malformedJson_returns4xxNotServerError() {
        int status = post("/api/clients", "{\"name\": \"broken\"").statusCode();
        assertTrue(status >= 400 && status < 500, "malformed JSON should be a client error, got " + status);
    }
}
