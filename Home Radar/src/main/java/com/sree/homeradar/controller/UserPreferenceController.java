package com.sree.homeradar.controller;

import com.sree.homeradar.exception.ResourceNotFoundException;
import com.sree.homeradar.model.dto.PreferenceBatchRequest;
import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.model.entity.UserPreference;
import com.sree.homeradar.repository.UserRepository;
import com.sree.homeradar.service.UserPreferenceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preferences")
@RequiredArgsConstructor
public class UserPreferenceController {

    private final UserPreferenceService userPreferenceService;
    private final UserRepository userRepository;

    private User getCurrentUser(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<UserPreference>> getAll() {
        return ResponseEntity.ok(userPreferenceService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserPreference> getById(@PathVariable Long id) {
        return userPreferenceService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserPreference>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userPreferenceService.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<UserPreference> create(@RequestBody UserPreference preference) {
        UserPreference created = userPreferenceService.create(preference);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserPreference> update(@PathVariable Long id, @RequestBody UserPreference preference) {
        UserPreference updated = userPreferenceService.update(id, preference);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userPreferenceService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> deleteByUserId(@PathVariable Long userId) {
        userPreferenceService.deleteByUserId(userId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Save or update multiple preferences for authenticated user.
     * Uses upsert semantics - existing preferences updated, new ones created.
     */
    @PostMapping("/batch")
    public ResponseEntity<List<UserPreference>> saveBatch(
            @Valid @RequestBody PreferenceBatchRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = getCurrentUser(userDetails);
        List<UserPreference> saved = userPreferenceService.saveAllForUser(
            user,
            request.getPreferences()
        );
        return ResponseEntity.ok(saved);
    }

    /**
     * Get all preferences for authenticated user.
     */
    @GetMapping("/me")
    public ResponseEntity<List<UserPreference>> getMyPreferences(
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = getCurrentUser(userDetails);
        List<UserPreference> preferences = userPreferenceService.findByUserId(user.getId());
        return ResponseEntity.ok(preferences);
    }
}
