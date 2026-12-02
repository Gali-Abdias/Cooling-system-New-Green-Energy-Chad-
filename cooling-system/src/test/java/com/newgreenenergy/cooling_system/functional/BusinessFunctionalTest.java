package com.newgreenenergy.cooling_system.functional;

import com.newgreenenergy.cooling_system.ApiTestBase;
import org.junit.jupiter.api.Test;

import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Functional / black-box tests for REQ-04 (clients), REQ-05 (interventions),
 * REQ-06 (billing), REQ-07 (spare parts) and REQ-08 (user management).
 * Techniques: equivalence partitioning, boundary value analysis, state transition, error guessing.
 */
class BusinessFunctionalTest extends ApiTestBase {

    // ---------- REQ-04 Client management ----------

    @Test
    void FT020_createClient_validData_returns200WithId() {
        HttpResponse<String> r = post("/api/clients",
                "{\"name\":\"Hotel Kempinski " + uid() + "\",\"type\":\"COMMERCIAL\",\"email\":\"k@test.td\"}");
        assertEquals(200, r.statusCode());
        assertNotNull(obj(r).get("id"));
    }

    @Test
    void FT021_createClient_missingName_returns400() {
        HttpResponse<String> r = post("/api/clients", "{\"type\":\"RESIDENTIAL\",\"email\":\"x@test.td\"}");
        assertEquals(400, r.statusCode(), "missing mandatory name must give a validation error, got " + r.statusCode());
    }

    @Test
    void FT022_getClient_nonExistentId_returns404() {
        assertEquals(404, get("/api/clients/999999").statusCode());
    }

    @Test
    void FT023_updateClient_nonExistentId_returns404() {
        assertEquals(404, put("/api/clients/999999", "{\"name\":\"X\",\"type\":\"RESIDENTIAL\"}").statusCode());
    }

    @Test
    void FT024_searchClients_partialCaseInsensitive_findsClient() {
        String tag = uid();
        createClient("Boulangerie " + tag.toUpperCase());
        List<Object> found = list(get("/api/clients/search?name=" + enc("boulangerie " + tag.toLowerCase())));
        assertEquals(1, found.size());
    }

    @Test
    void FT025_searchClients_noMatch_returnsEmptyList() {
        assertEquals(0, list(get("/api/clients/search?name=zz_no_match_" + uid())).size());
    }

    // ---------- REQ-05 Interventions ----------

    @SuppressWarnings("unchecked")
    private Map<String, Object> invoiceOfIntervention(long clientId, long interventionId) {
        for (Object o : list(get("/api/billing/invoices/client/" + clientId))) {
            Map<String, Object> inv = (Map<String, Object>) o;
            Map<String, Object> itv = (Map<String, Object>) inv.get("intervention");
            if (itv != null && ((Number) itv.get("id")).longValue() == interventionId) return inv;
        }
        return null;
    }

    @Test
    void FT026_createIntervention_autoCreatesIssuedInvoiceForClient() {
        long c = createClient("Itv client " + uid());
        long i = createIntervention(c, "AC not cooling", "2026-12-05T08:00:00", "2026-12-05T10:00:00");

        Map<String, Object> inv = invoiceOfIntervention(c, i);
        assertNotNull(inv, "an invoice must be generated automatically");
        assertEquals("ISSUED", inv.get("status"));
        assertEquals(0.0, ((Number) inv.get("totalAmount")).doubleValue());
    }

    @Test
    void FT027_createIntervention_endBeforeStart_returns400() {
        long c = createClient("Date client " + uid());
        HttpResponse<String> r = post("/api/interventions",
                interventionJson(c, "Bad dates", "2026-12-05T10:00:00", "2026-12-05T08:00:00", "PENDING"));
        assertEquals(400, r.statusCode(), "an intervention ending before it starts must be rejected, got " + r.statusCode());
    }

    @Test
    void FT028_cancelIntervention_linkedInvoiceBecomesCancelled() {
        long c = createClient("Cancel client " + uid());
        long i = createIntervention(c, "To cancel", "2026-12-06T08:00:00", "2026-12-06T09:00:00");

        HttpResponse<String> r = put("/api/interventions/" + i,
                interventionJson(c, "To cancel", "2026-12-06T08:00:00", "2026-12-06T09:00:00", "CANCELLED"));
        assertEquals(200, r.statusCode());
        assertEquals("CANCELLED", invoiceOfIntervention(c, i).get("status"));
    }

    @Test
    void FT029_updateIntervention_nonExistentId_returns404() {
        long c = createClient("Ghost client " + uid());
        HttpResponse<String> r = put("/api/interventions/999999",
                interventionJson(c, "x", "2026-12-06T08:00:00", "2026-12-06T09:00:00", "PENDING"));
        assertEquals(404, r.statusCode(), "unknown intervention should give 404, got " + r.statusCode());
    }

    @Test
    void FT030_batchDeleteInterventions_removesThem() {
        long c = createClient("Batch client " + uid());
        long a = createIntervention(c, "A", "2026-12-07T08:00:00", "2026-12-07T09:00:00");
        long b = createIntervention(c, "B", "2026-12-07T10:00:00", "2026-12-07T11:00:00");

        assertEquals(200, call("DELETE", "/api/interventions/batch", "[" + a + "," + b + "]").statusCode());
        assertEquals(404, get("/api/interventions/" + a).statusCode());
        assertEquals(404, get("/api/interventions/" + b).statusCode());
    }

    // ---------- REQ-06 Billing ----------

    private long newInvoiceId() {
        long c = createClient("Bill client " + uid());
        long i = createIntervention(c, "Billing job", "2026-12-08T08:00:00", "2026-12-08T09:00:00");
        return ((Number) invoiceOfIntervention(c, i).get("id")).longValue();
    }

    private HttpResponse<String> updateInvoice(long id, String amount, String status) {
        return put("/api/billing/invoices/" + id, "{\"totalAmount\":" + amount + ",\"status\":\"" + status + "\","
                + "\"issuedDate\":\"2026-12-08T08:00:00\",\"dueDate\":\"2027-01-07T08:00:00\",\"notes\":\"test\"}");
    }

    @Test
    void FT031_updateInvoice_markPaidWithAmount_returns200() {
        long id = newInvoiceId();
        HttpResponse<String> r = updateInvoice(id, "150000", "PAID");
        assertEquals(200, r.statusCode());
        assertEquals("PAID", obj(r).get("status"));
        assertEquals(150000.0, ((Number) obj(r).get("totalAmount")).doubleValue());
    }

    @Test
    void FT032_updateInvoice_negativeAmount_returns400() {
        HttpResponse<String> r = updateInvoice(newInvoiceId(), "-1", "ISSUED");
        assertEquals(400, r.statusCode(), "a negative invoice amount must be rejected, got " + r.statusCode());
    }

    @Test
    void FT033_updateInvoice_zeroAmount_boundaryAccepted() {
        assertEquals(200, updateInvoice(newInvoiceId(), "0", "ISSUED").statusCode());
    }

    @Test
    void FT034_getInvoice_nonExistentId_returns404() {
        assertEquals(404, get("/api/billing/invoices/999999").statusCode());
    }

    @Test
    void FT035_generateMissingInvoices_whenAllHaveInvoices_generatesZero() {
        createIntervention(createClient("Gen client " + uid()), "Gen", "2026-12-09T08:00:00", "2026-12-09T09:00:00");
        HttpResponse<String> r = post("/api/billing/invoices/generate", null);
        assertEquals(200, r.statusCode());
        assertEquals("Generated 0 invoice(s) for existing interventions.", r.body());
    }

    @Test
    void FT036_createExpense_returns200WithAmount() {
        HttpResponse<String> r = post("/api/billing/expenses",
                "{\"description\":\"Fuel for pickup\",\"category\":\"FUEL\",\"amount\":25000,\"date\":\"2026-12-01\"}");
        assertEquals(200, r.statusCode());
        assertEquals("FUEL", obj(r).get("category"));
    }

    // ---------- REQ-07 Spare parts ----------

    private void createPart(String name, int qty) {
        HttpResponse<String> r = post("/api/spare-parts", "{\"name\":\"" + name + "\",\"sku\":\"SKU-" + uid()
                + "\",\"quantityInStock\":" + qty + ",\"minStockLevel\":5,\"price\":12000,\"category\":\"Gas\"}");
        assertEquals(200, r.statusCode());
    }

    @Test
    @SuppressWarnings("unchecked")
    void FT037_lowStock_threshold5_boundaryValues4_5_6() {
        String tag = uid();
        createPart("R410A-" + tag + "-qty4", 4);
        createPart("R410A-" + tag + "-qty5", 5);
        createPart("R410A-" + tag + "-qty6", 6);

        List<String> low = list(get("/api/spare-parts/low-stock?threshold=5")).stream()
                .map(o -> (String) ((Map<String, Object>) o).get("name"))
                .filter(n -> n.contains(tag)).toList();

        assertEquals(List.of("R410A-" + tag + "-qty4"), low, "only quantity strictly below 5 is low stock");
    }

    @Test
    void FT038_createSparePart_duplicateSku_returns409or400() {
        String sku = "DUP-" + uid();
        String body = "{\"name\":\"Capacitor\",\"sku\":\"" + sku + "\",\"quantityInStock\":3}";
        assertEquals(200, post("/api/spare-parts", body).statusCode());
        int second = post("/api/spare-parts", body).statusCode();
        assertTrue(second == 409 || second == 400, "duplicate SKU must give a client error, got " + second);
    }

    // ---------- REQ-08 User management ----------

    @Test
    @SuppressWarnings("unchecked")
    void FT039_listUsers_doesNotExposePasswordHashes() {
        HttpResponse<String> r = get("/api/users");
        assertEquals(200, r.statusCode());
        for (Object o : list(r)) {
            assertFalse(((Map<String, Object>) o).containsKey("password"),
                    "GET /api/users exposes password hashes");
        }
    }

    @Test
    void FT040_updateUser_nonExistentId_returns404() {
        assertEquals(404, put("/api/users/999999",
                "{\"username\":\"x\",\"fullName\":\"x\",\"role\":\"TECHNICIAN\",\"active\":true}").statusCode());
    }
}
