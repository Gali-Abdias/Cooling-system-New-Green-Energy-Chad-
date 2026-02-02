package com.newgreenenergy.cooling_system.repository;

import com.newgreenenergy.cooling_system.model.SparePart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SparePartRepository extends JpaRepository<SparePart, Long> {
    List<SparePart> findByNameContainingIgnoreCase(String name);

    List<SparePart> findByCategory(String category);

    List<SparePart> findByQuantityInStockLessThan(Integer minVal);
}
