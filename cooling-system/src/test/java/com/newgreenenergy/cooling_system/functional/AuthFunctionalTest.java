package com.newgreenenergy.cooling_system.functional;

import com.newgreenenergy.cooling_system.ApiTestBase;
import com.newgreenenergy.cooling_system.repository.PasswordResetTokenRepository;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;

/**
 * Functional / black-box tests for REQ-01 (login), REQ-02 (client sign-up),
 * REQ-03 (password recovery) and REQ-09 (credential protection).
 * Techniques: equivalence partitioning, boundary value analysis, error guessing.
 */
class AuthFunctionalTest extends ApiTestBase {

    @Autowired UserRepository userRepository;
    @Autowired PasswordResetTokenRepository tokenRepository;

    // ---------- REQ-01 Login ----------

    @Test
    void FT001_login_validUsernameAndPassword_returns200() {
        HttpResponse<String> r = login("admin", "admin123");
        assertEquals(200, r.statusCode());
        assertEquals("admin", obj(r).get("username"));
        assertEquals("ADMIN", obj(r).get("role"));
    }

    @Test
    void FT002_login_validEmailInsteadOfUsername_returns200() {
        assertEquals(200, login("admin@cooling.com", "admin123").statusCode());
    }

    @Test
    void FT003_login_wrongPassword_returns401() {
        assertEquals(401, login("admin", "wrongPass").statusCode());
    }

    @Test
    void FT004_login_unknownUser_returns401() {
        assertEquals(401, login("nobody_" + uid(), "admin123").statusCode());
    }

    @Test
    void FT005_login_emptyUsernameAndPassword_returns401() {
        assertEquals(401, login("", "").statusCode());
    }

    @Test
    void FT006_login_passwordFieldMissing_returns401() {
        HttpResponse<String> r = post("/api/auth/login", "{\"username\":\"admin\"}");
        assertEquals(401, r.statusCode(), "missing password must be treated as invalid credentials, got " + r.statusCode());
    }

    @Test
    void FT007_login_responseDoesNotExposePasswordHash() {
        HttpResponse<String> r = login("admin", "admin123");
        assertEquals(200, r.statusCode());
        assertFalse(obj(r).containsKey("password"), "login response leaks the password hash: " + r.body());
    }

    // ---------- REQ-02 Client sign-up ----------

    @Test
    void FT008_signup_validClient_returns201AndCreatesClientProfile() {
        String u = "client_" + uid();
        HttpResponse<String> r = signup(u, "secret1", "CLIENT");
        assertEquals(201, r.statusCode());

        boolean profileExists = list(get("/api/clients/search?name=" + enc("Test " + u))).size() == 1;
        assertTrue(profileExists, "a client profile must be created for the new client account");
        assertEquals(200, login(u, "secret1").statusCode(), "new client must be able to log in");
    }

    @Test
    void FT009_signup_duplicateUsername_returns400() {
        String u = "dup_" + uid();
        assertEquals(201, signup(u, "secret1", "CLIENT").statusCode());
        assertEquals(400, signup(u, "secret2", "CLIENT").statusCode());
    }

    @Test
    void FT010_signup_missingPassword_returns400() {
        assertEquals(400, signup("nopw_" + uid(), null, "CLIENT").statusCode());
    }

    @Test
    void FT011_publicSignup_withAdminRole_isRejected() {
        HttpResponse<String> r = signup("hacker_" + uid(), "secret1", "ADMIN");
        assertTrue(r.statusCode() == 400 || r.statusCode() == 403,
                "anonymous sign-up must not be able to create an ADMIN account, got " + r.statusCode());
    }

    // ---------- REQ-03 Password recovery ----------

    @Test
    void FT012_forgotPassword_emptyEmail_returns400() {
        assertEquals(400, post("/api/auth/forgot-password", "{\"email\":\"\"}").statusCode());
    }

    @Test
    void FT013_forgotPassword_unregisteredEmail_returns404() {
        assertEquals(404, post("/api/auth/forgot-password", "{\"email\":\"ghost_" + uid() + "@test.td\"}").statusCode());
    }

    @Test
    void FT014_forgotPassword_registeredEmail_returns200AndSendsEmail() {
        String u = "fp_" + uid();
        signup(u, "secret1", "CLIENT");
        HttpResponse<String> r = post("/api/auth/forgot-password", "{\"email\":\"" + u + "@test.td\"}");
        assertEquals(200, r.statusCode());
        verify(emailService).sendHtmlEmail(eq(u + "@test.td"), anyString(), anyString());
    }

    @Test
    void FT015_resetPassword_invalidToken_returns400() {
        assertEquals(400, post("/api/auth/reset-password", "{\"token\":\"not-a-token\",\"password\":\"newPass1\"}").statusCode());
    }

    /** Requests a reset for a fresh user and returns {username, token}. */
    private String[] userWithResetToken() {
        String u = "rp_" + uid();
        signup(u, "oldPass1", "CLIENT");
        post("/api/auth/forgot-password", "{\"email\":\"" + u + "@test.td\"}");
        String token = tokenRepository.findByUser(userRepository.findByUsername(u).orElseThrow())
                .orElseThrow().getToken();
        return new String[]{u, token};
    }

    @Test
    void FT016_resetPassword_validToken_sixChars_returns200AndNewPasswordWorks() {
        String[] ut = userWithResetToken();
        HttpResponse<String> r = post("/api/auth/reset-password", "{\"token\":\"" + ut[1] + "\",\"password\":\"abc123\"}");
        assertEquals(200, r.statusCode());
        assertEquals(200, login(ut[0], "abc123").statusCode(), "new password must work");
        assertEquals(401, login(ut[0], "oldPass1").statusCode(), "old password must stop working");
    }

    @Test
    void FT017_resetPassword_fiveChars_belowMinimum_returns400() {
        String[] ut = userWithResetToken();
        HttpResponse<String> r = post("/api/auth/reset-password", "{\"token\":\"" + ut[1] + "\",\"password\":\"abc12\"}");
        assertEquals(400, r.statusCode(), "passwords shorter than 6 characters must be rejected by the server");
    }

    @Test
    void FT018_resetPassword_emptyPassword_returns400() {
        String[] ut = userWithResetToken();
        HttpResponse<String> r = post("/api/auth/reset-password", "{\"token\":\"" + ut[1] + "\",\"password\":\"\"}");
        assertEquals(400, r.statusCode(), "an empty password must be rejected");
    }

    @Test
    void FT041_login_plainTextPasswordIsNotWrittenToServerLog() {
        java.io.PrintStream original = System.out;
        java.io.ByteArrayOutputStream captured = new java.io.ByteArrayOutputStream();
        System.setOut(new java.io.PrintStream(captured, true));
        try {
            login("admin", "Sup3rSecretValue");
        } finally {
            System.setOut(original);
        }
        assertFalse(captured.toString().contains("Sup3rSecretValue"),
                "server console/log contains the plain-text password");
    }

    @Test
    void FT019_resetPassword_tokenUsedTwice_secondAttemptReturns400() {
        String[] ut = userWithResetToken();
        assertEquals(200, post("/api/auth/reset-password", "{\"token\":\"" + ut[1] + "\",\"password\":\"first1\"}").statusCode());
        assertEquals(400, post("/api/auth/reset-password", "{\"token\":\"" + ut[1] + "\",\"password\":\"second2\"}").statusCode());
    }
}
