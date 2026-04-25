package com.newgreenenergy.cooling_system.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseFixer implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        try {
            jdbcTemplate.execute("ALTER TABLE interventions DROP CONSTRAINT IF EXISTS fkdu9doet1kj2ax3e552sjx6rrl");
            System.out.println("Dropped legacy foreign key constraint successfully!");
        } catch (Exception e) {
            System.out.println("Constraint might not exist or already dropped: " + e.getMessage());
        }
    }
}
