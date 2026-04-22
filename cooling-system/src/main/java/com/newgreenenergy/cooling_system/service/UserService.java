package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

import com.newgreenenergy.cooling_system.model.Client;
import com.newgreenenergy.cooling_system.model.ClientType;
import com.newgreenenergy.cooling_system.model.UserRole;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    @Autowired
    private EmailService emailService;

    public User createUser(User user) {
        String rawPassword = user.getPassword(); // Capture raw password before hashing
        
        // Hash password before saving
        user.setPassword(passwordEncoder.encode(rawPassword));

        // Automatically create a associated Client profile if the user is a client
        if (UserRole.CLIENT.equals(user.getRole())) {
            Client newClient = new Client();
            // Default to the user's name and email
            newClient.setName(user.getFullName() != null && !user.getFullName().isEmpty() ? user.getFullName()
                    : user.getUsername());
            newClient.setEmail(user.getEmail());
            newClient.setPhone(user.getPhone());
            newClient.setAddress(user.getAddress());
            newClient.setType(ClientType.RESIDENTIAL); // Default to RESIDENTIAL
            newClient.setUser(user);

            user.setClient(newClient);
        }

        User savedUser = userRepository.save(user);

        // Send welcome email for staff (non-clients)
        if (user.getRole() != UserRole.CLIENT && user.getEmail() != null && !user.getEmail().isEmpty()) {
            try {
                String name = user.getFullName() != null ? user.getFullName() : user.getUsername();
                emailService.sendWelcomeEmail(user.getEmail(), name, user.getUsername(), rawPassword, user.getRole().toString());
            } catch (Exception e) {
                System.err.println("Failed to send welcome email to " + user.getEmail() + ": " + e.getMessage());
            }
        }

        return savedUser;
    }

    public User updateUser(Long id, User details) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setUsername(details.getUsername());
                    if (details.getPassword() != null && !details.getPassword().isEmpty()) {
                        user.setPassword(passwordEncoder.encode(details.getPassword()));
                    }
                    user.setFullName(details.getFullName());
                    user.setEmail(details.getEmail());
                    user.setRole(details.getRole());
                    user.setActive(details.getActive());
                    
                    if (user.getClient() != null) {
                        if (details.getPhone() != null) user.getClient().setPhone(details.getPhone());
                        if (details.getAddress() != null) user.getClient().setAddress(details.getAddress());
                    }

                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    public Optional<User> login(String usernameOrEmail, String password) {
        System.out.println("DEBUG: Attempting login for: " + usernameOrEmail);
        Optional<User> userOpt = userRepository.findByUsernameOrEmail(usernameOrEmail, usernameOrEmail);

        if (userOpt.isPresent()) {
            System.out.println("DEBUG: User found: " + userOpt.get().getUsername());
            if (passwordEncoder.matches(password, userOpt.get().getPassword())) {
                System.out.println("DEBUG: Password match!");
            } else {
                System.out.println(
                        "DEBUG: Password MISMATCH for user: " + userOpt.get().getUsername());
            }
        } else {
            System.out.println("DEBUG: User NOT found");
        }

        // Use password encoder to match raw password to hashed password
        return userOpt.filter(user -> passwordEncoder.matches(password, user.getPassword()));
    }
}
