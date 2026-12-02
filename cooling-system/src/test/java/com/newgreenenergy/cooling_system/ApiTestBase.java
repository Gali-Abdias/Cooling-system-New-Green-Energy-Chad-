package com.newgreenenergy.cooling_system;

import com.newgreenenergy.cooling_system.service.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

/**
 * Test harness shared by the functional, integration and system-level API tests.
 * Starts the complete Spring Boot backend on a random port (H2 in-memory database)
 * and talks to it over real HTTP, exactly like the React frontend does.
 * The only stub is EmailService, so that no real e-mail is sent.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
public abstract class ApiTestBase {

    @Value("${local.server.port}")
    protected int port;

    @MockitoBean
    protected EmailService emailService;

    protected static final HttpClient HTTP = HttpClient.newHttpClient();
    protected static final JsonParser JSON = JsonParserFactory.getJsonParser();

    @BeforeEach
    void stubEmail() {
        when(emailService.sendHtmlEmail(anyString(), anyString(), anyString())).thenReturn(true);
    }

    /** Short random suffix so test data never collides between tests. */
    protected static String uid() {
        return UUID.randomUUID().toString().substring(0, 8);
    }

    protected static String enc(String s) {
        return URLEncoder.encode(s, StandardCharsets.UTF_8);
    }

    protected HttpResponse<String> call(String method, String path, String jsonBody) {
        try {
            HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                    .header("Content-Type", "application/json");
            b.method(method, jsonBody == null ? HttpRequest.BodyPublishers.noBody()
                    : HttpRequest.BodyPublishers.ofString(jsonBody));
            return HTTP.send(b.build(), HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    protected HttpResponse<String> get(String path) { return call("GET", path, null); }
    protected HttpResponse<String> post(String path, String body) { return call("POST", path, body); }
    protected HttpResponse<String> put(String path, String body) { return call("PUT", path, body); }
    protected HttpResponse<String> delete(String path) { return call("DELETE", path, null); }

    protected static Map<String, Object> obj(HttpResponse<String> r) { return JSON.parseMap(r.body()); }
    protected static List<Object> list(HttpResponse<String> r) { return JSON.parseList(r.body()); }

    protected static long id(HttpResponse<String> r) {
        return ((Number) obj(r).get("id")).longValue();
    }

    // ---------- reusable test-data builders ----------

    protected long createClient(String name) {
        HttpResponse<String> r = post("/api/clients",
                "{\"name\":\"" + name + "\",\"type\":\"COMMERCIAL\",\"email\":\"c" + uid() + "@test.td\","
                        + "\"phone\":\"+23566000000\",\"address\":\"N'Djamena\"}");
        if (r.statusCode() != 200) throw new IllegalStateException("client setup failed: " + r.statusCode() + " " + r.body());
        return id(r);
    }

    protected long createIntervention(long clientId, String title, String start, String end) {
        HttpResponse<String> r = post("/api/interventions", interventionJson(clientId, title, start, end, "PENDING"));
        if (r.statusCode() != 200) throw new IllegalStateException("intervention setup failed: " + r.statusCode() + " " + r.body());
        return id(r);
    }

    protected static String interventionJson(long clientId, String title, String start, String end, String status) {
        return "{\"title\":\"" + title + "\",\"description\":\"Compressor check\",\"client\":{\"id\":" + clientId + "},"
                + "\"scheduledStart\":\"" + start + "\",\"scheduledEnd\":\"" + end + "\","
                + "\"status\":\"" + status + "\",\"priority\":\"HIGH\",\"location\":\"Moursal\"}";
    }

    protected HttpResponse<String> signup(String username, String password, String role) {
        String pw = password == null ? "" : ",\"password\":\"" + password + "\"";
        return post("/api/auth/signup", "{\"username\":\"" + username + "\"" + pw + ",\"fullName\":\"Test " + username
                + "\",\"email\":\"" + username + "@test.td\",\"role\":\"" + role + "\"}");
    }

    protected HttpResponse<String> login(String username, String password) {
        return post("/api/auth/login", "{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}");
    }
}
