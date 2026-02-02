package com.newgreenenergy.cooling_system.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.math.BigDecimal;

@Entity
@Table(name = "expenses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Expense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description;

    @Enumerated(EnumType.STRING)
    private ExpenseCategory category; // FUEL, PARTS_PURCHASE, SALARY, OTHER

    private BigDecimal amount;
    private LocalDate date;

    @ManyToOne
    @JoinColumn(name = "technician_id")
    private Technician technician; // If expense is related to a technician
}
