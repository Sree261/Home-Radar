package com.sree.homeradar.controller;

import com.sree.homeradar.model.entity.AmenityCategory;
import com.sree.homeradar.service.AmenityCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class AmenityCategoryController {

    private final AmenityCategoryService amenityCategoryService;

    @GetMapping
    public ResponseEntity<List<AmenityCategory>> getAll() {
        return ResponseEntity.ok(amenityCategoryService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AmenityCategory> getById(@PathVariable Long id) {
        return amenityCategoryService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/name/{name}")
    public ResponseEntity<AmenityCategory> getByName(@PathVariable String name) {
        return amenityCategoryService.findByName(name)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/defaults")
    public ResponseEntity<List<AmenityCategory>> getDefaults() {
        return ResponseEntity.ok(amenityCategoryService.findDefaults());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AmenityCategory>> getByCreatedBy(@PathVariable Long userId) {
        return ResponseEntity.ok(amenityCategoryService.findByCreatedBy(userId));
    }

    @PostMapping
    public ResponseEntity<AmenityCategory> create(@RequestBody AmenityCategory category) {
        AmenityCategory created = amenityCategoryService.create(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AmenityCategory> update(@PathVariable Long id, @RequestBody AmenityCategory category) {
        AmenityCategory updated = amenityCategoryService.update(id, category);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        amenityCategoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
