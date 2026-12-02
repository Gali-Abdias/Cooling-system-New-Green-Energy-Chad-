package com.newgreenenergy.cooling_system.unit;

import com.newgreenenergy.cooling_system.model.Client;
import com.newgreenenergy.cooling_system.model.ClientType;
import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.model.UserRole;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import com.newgreenenergy.cooling_system.service.EmailService;
import com.newgreenenergy.cooling_system.service.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit / white-box tests for UserService.
 * Dependencies (repository, password encoder, e-mail) are replaced by Mockito mocks
 * so that each branch of the service logic can be exercised in isolation.
 */
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock EmailService emailService;
    @InjectMocks UserService userService;

    private User user(String username, String fullName, String email, UserRole role) {
        User u = new User();
        u.setUsername(username);
        u.setFullName(fullName);
        u.setEmail(email);
        u.setRole(role);
        u.setPassword("secret1");
        return u;
    }

    @Test
    void UT001_createUser_hashesPasswordBeforeSaving() {
        when(passwordEncoder.encode("secret1")).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        User saved = userService.createUser(user("tech1", "Tech One", "", UserRole.TECHNICIAN));

        assertEquals("HASHED", saved.getPassword());
        verify(passwordEncoder).encode("secret1");
    }

    @Test
    void UT002_createUser_clientRole_createsClientProfileFromFullName() {
        when(passwordEncoder.encode(anyString())).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        User u = user("jdoe", "John Doe", "john@test.td", UserRole.CLIENT);
        u.setPhone("+23566000000");

        User saved = userService.createUser(u);

        Client c = saved.getClient();
        assertNotNull(c, "client profile must be created");
        assertEquals("John Doe", c.getName());
        assertEquals("john@test.td", c.getEmail());
        assertEquals("+23566000000", c.getPhone());
        assertEquals(ClientType.RESIDENTIAL, c.getType());
        assertSame(saved, c.getUser());
        verifyNoInteractions(emailService); // clients do not receive the staff welcome e-mail
    }

    @Test
    void UT003_createUser_clientRoleWithEmptyFullName_usesUsernameAsClientName() {
        when(passwordEncoder.encode(anyString())).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        User saved = userService.createUser(user("jdoe", "", "john@test.td", UserRole.CLIENT));

        assertEquals("jdoe", saved.getClient().getName());
    }

    @Test
    void UT004_createUser_staffWithEmail_sendsWelcomeEmailWithRawPassword() {
        when(passwordEncoder.encode(anyString())).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        userService.createUser(user("mgr", "Manager One", "mgr@test.td", UserRole.MANAGER));

        verify(emailService).sendWelcomeEmail("mgr@test.td", "Manager One", "mgr", "secret1", "MANAGER");
    }

    @Test
    void UT005_createUser_staffWithoutEmail_doesNotSendEmail() {
        when(passwordEncoder.encode(anyString())).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        userService.createUser(user("mgr", "Manager One", null, UserRole.MANAGER));

        verifyNoInteractions(emailService);
    }

    @Test
    void UT006_createUser_emailFailure_userIsStillCreated() {
        when(passwordEncoder.encode(anyString())).thenReturn("HASHED");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        when(emailService.sendWelcomeEmail(any(), any(), any(), any(), any()))
                .thenThrow(new RuntimeException("SMTP down"));

        User saved = assertDoesNotThrow(() ->
                userService.createUser(user("mgr", "Manager One", "mgr@test.td", UserRole.MANAGER)));

        assertEquals("mgr", saved.getUsername());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void UT007_login_correctPassword_returnsUser() {
        User stored = user("admin", "Admin", "admin@cooling.com", UserRole.ADMIN);
        stored.setPassword("HASH");
        when(userRepository.findByUsernameOrEmail("admin", "admin")).thenReturn(Optional.of(stored));
        when(passwordEncoder.matches("admin123", "HASH")).thenReturn(true);

        assertTrue(userService.login("admin", "admin123").isPresent());
    }

    @Test
    void UT008_login_wrongPassword_returnsEmpty() {
        User stored = user("admin", "Admin", "admin@cooling.com", UserRole.ADMIN);
        stored.setPassword("HASH");
        when(userRepository.findByUsernameOrEmail("admin", "admin")).thenReturn(Optional.of(stored));
        when(passwordEncoder.matches("wrong", "HASH")).thenReturn(false);

        assertTrue(userService.login("admin", "wrong").isEmpty());
    }

    @Test
    void UT009_login_unknownUser_returnsEmptyWithoutCheckingPassword() {
        when(userRepository.findByUsernameOrEmail("ghost", "ghost")).thenReturn(Optional.empty());

        assertTrue(userService.login("ghost", "x").isEmpty());
        verify(passwordEncoder, never()).matches(any(), any());
    }

    @Test
    void UT010_updateUser_notFound_throwsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> userService.updateUser(99L, new User()));
        assertTrue(ex.getMessage().contains("User not found"));
    }

    @Test
    void UT011_updateUser_blankPassword_keepsExistingHash() {
        User stored = user("tech1", "Tech", "t@test.td", UserRole.TECHNICIAN);
        stored.setPassword("OLD_HASH");
        when(userRepository.findById(1L)).thenReturn(Optional.of(stored));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        User details = user("tech1", "Tech Updated", "t@test.td", UserRole.TECHNICIAN);
        details.setPassword("");
        details.setActive(true);

        User result = userService.updateUser(1L, details);

        assertEquals("OLD_HASH", result.getPassword());
        assertEquals("Tech Updated", result.getFullName());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void UT012_updateUser_newPassword_isHashed() {
        User stored = user("tech1", "Tech", "t@test.td", UserRole.TECHNICIAN);
        stored.setPassword("OLD_HASH");
        when(userRepository.findById(1L)).thenReturn(Optional.of(stored));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        when(passwordEncoder.encode("newPass1")).thenReturn("NEW_HASH");
        User details = user("tech1", "Tech", "t@test.td", UserRole.TECHNICIAN);
        details.setPassword("newPass1");

        assertEquals("NEW_HASH", userService.updateUser(1L, details).getPassword());
    }

    @Test
    void UT013_updateUser_withClientProfile_updatesPhoneAndAddress() {
        User stored = user("jdoe", "John", "j@test.td", UserRole.CLIENT);
        Client c = new Client();
        c.setPhone("old");
        c.setAddress("old");
        stored.setClient(c);
        when(userRepository.findById(1L)).thenReturn(Optional.of(stored));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        User details = user("jdoe", "John", "j@test.td", UserRole.CLIENT);
        details.setPassword(null);
        details.setPhone("+23599111111");
        details.setAddress("N'Djamena");

        User result = userService.updateUser(1L, details);

        assertEquals("+23599111111", result.getClient().getPhone());
        assertEquals("N'Djamena", result.getClient().getAddress());
    }
}
