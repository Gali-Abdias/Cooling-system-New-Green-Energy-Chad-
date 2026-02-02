package com.newgreenenergy.cooling_system.config;

import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.model.UserRole;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setPassword("admin123"); // In real app, hash this
                admin.setEmail("admin@cooling.com");
                admin.setFullName("System Administrator");
                admin.setRole(UserRole.ADMIN);
                admin.setActive(true);

                userRepository.save(admin);
                System.out.println("DEBUG: Created default ADMIN user (admin/admin123)");
            }
        };
    }
}
