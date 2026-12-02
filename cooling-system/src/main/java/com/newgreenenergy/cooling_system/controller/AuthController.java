package com.newgreenenergy.cooling_system.controller;

import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        // D-01: never write the submitted password to the log
        System.out.println("DEBUG: AuthController received login request - Username: " + username);

        return userService.login(username, password)
                .map(user -> ResponseEntity.ok().body((Object) user))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials"));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        try {
            User createdUser = userService.createUser(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error registering user: " + e.getMessage());
        }
    }

    @Autowired
    private com.newgreenenergy.cooling_system.service.PasswordResetService passwordResetService;

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }

        try {
            passwordResetService.processForgotPassword(email);
            return ResponseEntity.ok().body(Map.of("message", "A password reset link has been successfully sent to " + email + "."));
        } catch (RuntimeException e) {
            String message = e.getMessage();
            HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
            
            if (message.contains("not registered")) {
                status = HttpStatus.NOT_FOUND;
            }
            
            return ResponseEntity.status(status).body(Map.of("message", message));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An unexpected error occurred. Please try again later."));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");

        if (token == null || newPassword == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Token and new password are required"));
        }
        // D-04: enforce the same 6-character minimum as the frontend form
        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters long"));
        }

        try {
            boolean success = passwordResetService.updatePassword(token, newPassword);
            if (success) {
                return ResponseEntity.ok().body(Map.of("message", "Password has been successfully updated."));
            } else {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid or expired password reset token."));
            }
        } catch (Exception e) {
            System.err.println("Error processing password reset: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while processing your request."));
        }
    }
}
