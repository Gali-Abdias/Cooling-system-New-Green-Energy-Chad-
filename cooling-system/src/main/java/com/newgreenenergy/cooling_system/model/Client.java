package com.newgreenenergy.cooling_system.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Table(name = "clients")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private ClientType type; // RESIDENTIAL, COMMERCIAL

    private String email;
    private String phone;
    private String address;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @com.fasterxml.jackson.annotation.JsonIgnore // Prevent infinite recursion during JSON serialization
    private User user;

    // We will add relationships later as we implement other modules
    // @OneToMany(mappedBy = "client")
    // private List<Intervention> interventions;
}
