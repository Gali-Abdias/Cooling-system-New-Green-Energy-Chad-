package com.newgreenenergy.cooling_system.unit;

import com.newgreenenergy.cooling_system.model.PasswordResetToken;
import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.repository.PasswordResetTokenRepository;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import com.newgreenenergy.cooling_system.service.EmailService;
import com.newgreenenergy.cooling_system.service.PasswordResetService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Unit / white-box tests for PasswordResetService and PasswordResetToken. */
@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    @Mock PasswordResetTokenRepository tokenRepository;
    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock EmailService emailService;
    @InjectMocks PasswordResetService service;

    private User user() {
        User u = new User();
        u.setId(1L);
        u.setUsername("jdoe");
        u.setFullName("John Doe");
        u.setEmail("john@test.td");
        u.setPassword("OLD_HASH");
        return u;
    }

    private PasswordResetToken token(User u, LocalDateTime expiry) {
        PasswordResetToken t = new PasswordResetToken();
        t.setToken("tok-123");
        t.setUser(u);
        t.setExpiryDate(expiry);
        return t;
    }

    @Test
    void UT014_forgotPassword_unregisteredEmail_throwsNotRegistered() {
        when(userRepository.findByEmail("nobody@test.td")).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.processForgotPassword("nobody@test.td"));
        assertTrue(ex.getMessage().contains("not registered"));
        verifyNoInteractions(emailService);
    }

    @Test
    void UT015_forgotPassword_registeredEmail_savesNewTokenValid24hAndSendsEmail() {
        User u = user();
        when(userRepository.findByEmail("john@test.td")).thenReturn(Optional.of(u));
        when(tokenRepository.findByUser(u)).thenReturn(Optional.empty());
        when(emailService.sendHtmlEmail(eq("john@test.td"), anyString(), anyString())).thenReturn(true);

        LocalDateTime before = LocalDateTime.now();
        service.processForgotPassword("john@test.td");

        ArgumentCaptor<PasswordResetToken> saved = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(tokenRepository).save(saved.capture());
        PasswordResetToken t = saved.getValue();
        assertNotNull(t.getToken());
        assertSame(u, t.getUser());
        assertFalse(t.getExpiryDate().isBefore(before.plusHours(24)));
        assertTrue(t.getExpiryDate().isBefore(before.plusHours(24).plusMinutes(1)));

        ArgumentCaptor<String> body = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendHtmlEmail(eq("john@test.td"), anyString(), body.capture());
        assertTrue(body.getValue().contains("/reset-password/" + t.getToken()));
    }

    @Test
    void UT016_forgotPassword_existingToken_isReusedNotDuplicated() {
        User u = user();
        PasswordResetToken existing = token(u, LocalDateTime.now().minusDays(1));
        when(userRepository.findByEmail("john@test.td")).thenReturn(Optional.of(u));
        when(tokenRepository.findByUser(u)).thenReturn(Optional.of(existing));
        when(emailService.sendHtmlEmail(anyString(), anyString(), anyString())).thenReturn(true);

        service.processForgotPassword("john@test.td");

        verify(tokenRepository).save(existing);
        assertNotEquals("tok-123", existing.getToken(), "token value must be regenerated");
        assertFalse(existing.isExpired(), "expiry must be renewed");
    }

    @Test
    void UT017_forgotPassword_emailNotSent_throwsUnableToSend() {
        User u = user();
        when(userRepository.findByEmail("john@test.td")).thenReturn(Optional.of(u));
        when(tokenRepository.findByUser(u)).thenReturn(Optional.empty());
        when(emailService.sendHtmlEmail(anyString(), anyString(), anyString())).thenReturn(false);

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.processForgotPassword("john@test.td"));
        assertTrue(ex.getMessage().contains("unable to send"));
    }

    @Test
    void UT018_updatePassword_unknownToken_returnsFalse() {
        when(tokenRepository.findByToken("bad")).thenReturn(Optional.empty());

        assertFalse(service.updatePassword("bad", "newPass1"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void UT019_updatePassword_expiredToken_returnsFalseAndKeepsPassword() {
        User u = user();
        when(tokenRepository.findByToken("tok-123"))
                .thenReturn(Optional.of(token(u, LocalDateTime.now().minusSeconds(1))));

        assertFalse(service.updatePassword("tok-123", "newPass1"));
        assertEquals("OLD_HASH", u.getPassword());
        verify(userRepository, never()).save(any());
    }

    @Test
    void UT020_updatePassword_validToken_hashesPasswordAndDeletesToken() {
        User u = user();
        PasswordResetToken t = token(u, LocalDateTime.now().plusHours(1));
        when(tokenRepository.findByToken("tok-123")).thenReturn(Optional.of(t));
        when(passwordEncoder.encode("newPass1")).thenReturn("NEW_HASH");

        assertTrue(service.updatePassword("tok-123", "newPass1"));
        assertEquals("NEW_HASH", u.getPassword());
        verify(userRepository).save(u);
        verify(tokenRepository).delete(t);
    }

    @Test
    void UT021_validateToken_validExpiredAndUnknown() {
        User u = user();
        when(tokenRepository.findByToken("valid")).thenReturn(Optional.of(token(u, LocalDateTime.now().plusMinutes(5))));
        when(tokenRepository.findByToken("expired")).thenReturn(Optional.of(token(u, LocalDateTime.now().minusMinutes(5))));
        when(tokenRepository.findByToken("unknown")).thenReturn(Optional.empty());

        assertTrue(service.validatePasswordResetToken("valid"));
        assertFalse(service.validatePasswordResetToken("expired"));
        assertFalse(service.validatePasswordResetToken("unknown"));
    }

    @Test
    void UT022_tokenIsExpired_boundaryAroundNow() {
        // Boundary values: 1 second before now (expired) and 1 second after now (still valid)
        assertTrue(token(user(), LocalDateTime.now().minusSeconds(1)).isExpired());
        assertFalse(token(user(), LocalDateTime.now().plusSeconds(1)).isExpired());
    }
}
