package com.sree.homeradar.controller;

import com.sree.homeradar.model.dto.SavePropertyRequest;
import com.sree.homeradar.model.dto.SavedPropertyResponse;
import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.repository.UserRepository;
import com.sree.homeradar.service.SavedPropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/saved-properties")
@RequiredArgsConstructor
@Slf4j
public class SavedPropertyController {

    private final SavedPropertyService savedPropertyService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<SavedPropertyResponse> saveProperty(
            @Valid @RequestBody SavePropertyRequest request,
            Authentication authentication) {
        log.info("POST /api/saved-properties - Saving property: {}", request.getAddress());
        Long userId = getUserId(authentication);
        SavedPropertyResponse response = savedPropertyService.saveProperty(userId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<SavedPropertyResponse>> getSavedProperties(Authentication authentication) {
        log.info("GET /api/saved-properties - Fetching saved properties");
        Long userId = getUserId(authentication);
        List<SavedPropertyResponse> properties = savedPropertyService.getSavedProperties(userId);
        return ResponseEntity.ok(properties);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SavedPropertyResponse> getSavedPropertyById(
            @PathVariable Long id,
            Authentication authentication) {
        log.info("GET /api/saved-properties/{} - Fetching saved property", id);
        Long userId = getUserId(authentication);
        SavedPropertyResponse property = savedPropertyService.getSavedPropertyById(userId, id);
        return ResponseEntity.ok(property);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSavedProperty(
            @PathVariable Long id,
            Authentication authentication) {
        log.info("DELETE /api/saved-properties/{} - Deleting saved property", id);
        Long userId = getUserId(authentication);
        savedPropertyService.deleteSavedProperty(userId, id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/check")
    public ResponseEntity<Map<String, Boolean>> checkIfPropertySaved(
            @RequestParam String address,
            Authentication authentication) {
        log.info("GET /api/saved-properties/check?address={}", address);
        Long userId = getUserId(authentication);
        boolean isSaved = savedPropertyService.isPropertySaved(userId, address);
        return ResponseEntity.ok(Map.of("saved", isSaved));
    }

    private Long getUserId(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + email));
    }
}
