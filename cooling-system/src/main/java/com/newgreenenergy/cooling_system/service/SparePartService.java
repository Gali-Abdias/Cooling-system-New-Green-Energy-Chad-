package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.SparePart;
import com.newgreenenergy.cooling_system.repository.SparePartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SparePartService {

    @Autowired
    private SparePartRepository sparePartRepository;

    public List<SparePart> getAllSpareParts() {
        return sparePartRepository.findAll();
    }

    public Optional<SparePart> getSparePartById(Long id) {
        return sparePartRepository.findById(id);
    }

    public SparePart createSparePart(SparePart sparePart) {
        return sparePartRepository.save(sparePart);
    }

    public SparePart updateSparePart(Long id, SparePart details) {
        return sparePartRepository.findById(id)
                .map(part -> {
                    part.setName(details.getName());
                    part.setDescription(details.getDescription());
                    part.setSku(details.getSku());
                    part.setQuantityInStock(details.getQuantityInStock());
                    part.setMinStockLevel(details.getMinStockLevel());
                    part.setPrice(details.getPrice());
                    part.setSupplier(details.getSupplier());
                    part.setImageUrl(details.getImageUrl());
                    part.setCategory(details.getCategory());
                    return sparePartRepository.save(part);
                })
                .orElseThrow(() -> new RuntimeException("Spare part not found with id " + id));
    }

    public void deleteSparePart(Long id) {
        sparePartRepository.deleteById(id);
    }

    public List<SparePart> getLowStockParts(Integer threshold) {
        return sparePartRepository.findByQuantityInStockLessThan(threshold);
    }
}
