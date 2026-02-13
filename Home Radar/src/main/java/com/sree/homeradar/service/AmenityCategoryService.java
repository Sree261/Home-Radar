package com.sree.homeradar.service;

import com.sree.homeradar.model.entity.AmenityCategory;
import com.sree.homeradar.repository.AmenityCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AmenityCategoryService {

    private final AmenityCategoryRepository amenityCategoryRepository;

    public List<AmenityCategory> findAll() {
        return amenityCategoryRepository.findAll();
    }

    public Optional<AmenityCategory> findById(Long id) {
        return amenityCategoryRepository.findById(id);
    }

    public Optional<AmenityCategory> findByName(String name) {
        return amenityCategoryRepository.findByName(name);
    }

    public List<AmenityCategory> findDefaults() {
        return amenityCategoryRepository.findByIsDefaultTrue();
    }

    public List<AmenityCategory> findByCreatedBy(Long userId) {
        return amenityCategoryRepository.findByCreatedById(userId);
    }

    public boolean existsByName(String name) {
        return amenityCategoryRepository.existsByName(name);
    }

    @Transactional
    public AmenityCategory create(AmenityCategory category) {
        if (existsByName(category.getName())) {
            throw new RuntimeException("Category with name '" + category.getName() + "' already exists");
        }
        return amenityCategoryRepository.save(category);
    }

    @Transactional
    public AmenityCategory update(Long id, AmenityCategory updatedCategory) {
        return amenityCategoryRepository.findById(id)
                .map(cat -> {
                    cat.setName(updatedCategory.getName());
                    cat.setDescription(updatedCategory.getDescription());
                    return amenityCategoryRepository.save(cat);
                })
                .orElseThrow(() -> new RuntimeException("AmenityCategory not found with id: " + id));
    }

    @Transactional
    public void delete(Long id) {
        amenityCategoryRepository.deleteById(id);
    }
}
