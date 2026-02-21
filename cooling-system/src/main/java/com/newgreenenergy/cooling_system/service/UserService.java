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

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public User createUser(User user) {
        // In a real app, hash password here

        // Automatically create a associated Client profile if the user is a client
        if (UserRole.CLIENT.equals(user.getRole())) {
            Client newClient = new Client();
            // Default to the user's name and email
            newClient.setName(user.getFullName() != null && !user.getFullName().isEmpty() ? user.getFullName()
                    : user.getUsername());
            newClient.setEmail(user.getEmail());
            newClient.setType(ClientType.RESIDENTIAL); // Default to RESIDENTIAL
            newClient.setUser(user);

            user.setClient(newClient);
        }

        return userRepository.save(user);
    }

    public User updateUser(Long id, User details) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setUsername(details.getUsername());
                    if (details.getPassword() != null && !details.getPassword().isEmpty()) {
                        user.setPassword(details.getPassword()); // Hash this
                    }
                    user.setFullName(details.getFullName());
                    user.setEmail(details.getEmail());
                    user.setRole(details.getRole());
                    user.setActive(details.getActive());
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
            if (userOpt.get().getPassword().equals(password)) {
                System.out.println("DEBUG: Password match!");
            } else {
                System.out.println(
                        "DEBUG: Password MISMATCH. Input: " + password + ", Stored: " + userOpt.get().getPassword());
            }
        } else {
            System.out.println("DEBUG: User NOT found");
        }

        // Simple password check (should use hashing in production)
        return userOpt.filter(user -> user.getPassword().equals(password));
    }
}
