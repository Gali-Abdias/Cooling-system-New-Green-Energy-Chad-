package com.newgreenenergy.cooling_system.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.newgreenenergy.cooling_system.model.SparePart;
import com.newgreenenergy.cooling_system.service.SparePartService;

@RestController
@RequestMapping("/api/spare-parts")
@CrossOrigin(origins = "*")
public class SparePartController {

    @Autowired
    private SparePartService sparePartService;

    @GetMapping
    public List<SparePart> getAllSpareParts() {
        return sparePartService.getAllSpareParts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<SparePart> getSparePartById(@PathVariable Long id) {
        return sparePartService.getSparePartById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createSparePart(@RequestBody SparePart sparePart) {
        try {
            return ResponseEntity.ok(sparePartService.createSparePart(sparePart));
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            // D-09: duplicate SKU (unique constraint) is a conflict, not a server crash
            return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT)
                    .body(java.util.Map.of("message", "A spare part with this SKU already exists"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<SparePart> updateSparePart(@PathVariable Long id, @RequestBody SparePart sparePart) {
        try {
            return ResponseEntity.ok(sparePartService.updateSparePart(id, sparePart));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSparePart(@PathVariable Long id) {
        sparePartService.deleteSparePart(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/low-stock")
    public List<SparePart> getLowStockParts(@RequestParam(defaultValue = "5") Integer threshold) {
        return sparePartService.getLowStockParts(threshold);
    }
}
