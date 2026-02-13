package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.AnalysisSnapshot;
import com.sree.homeradar.model.dto.SavePropertyRequest;
import com.sree.homeradar.model.dto.SavedPropertyResponse;
import com.sree.homeradar.model.entity.SavedProperty;
import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.repository.SavedPropertyRepository;
import com.sree.homeradar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SavedPropertyService {

    private final SavedPropertyRepository savedPropertyRepository;
    private final UserRepository userRepository;

    @Transactional
    public SavedPropertyResponse saveProperty(Long userId, SavePropertyRequest request) {
        log.info("Saving property for user: {}, address: {}", userId, request.getAddress());

        // Check if property already saved
        if (savedPropertyRepository.existsByUserIdAndAddress(userId, request.getAddress())) {
            throw new IllegalArgumentException("Property already saved");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Extract city from address (simple extraction - take second-to-last component)
        String city = extractCityFromAddress(request.getAddress());

        // Build analysis snapshot
        AnalysisSnapshot analysisSnapshot = AnalysisSnapshot.builder()
                .scoreBreakdown(request.getScoreBreakdown())
                .amenitiesByCategory(request.getAmenitiesByCategory())
                .dealbreakers(request.getDealbreakers())
                .build();

        SavedProperty savedProperty = SavedProperty.builder()
                .user(user)
                .address(request.getAddress())
                .city(city)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .overallScore(request.getOverallScore())
                .hasDealbreakers(request.getHasDealbreakers())
                .analysisSnapshot(analysisSnapshot)
                .analyzedAt(request.getAnalyzedAt() != null ? request.getAnalyzedAt() : LocalDateTime.now())
                .build();

        SavedProperty saved = savedPropertyRepository.save(savedProperty);
        log.info("Property saved with ID: {}", saved.getId());

        return mapToResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<SavedPropertyResponse> getSavedProperties(Long userId) {
        log.info("Fetching saved properties for user: {}", userId);
        List<SavedProperty> properties = savedPropertyRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return properties.stream()
                .map(p -> mapToResponse(p, false))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SavedPropertyResponse getSavedPropertyById(Long userId, Long propertyId) {
        log.info("Fetching saved property: {} for user: {}", propertyId, userId);
        SavedProperty property = savedPropertyRepository.findByIdAndUserId(propertyId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Saved property not found"));
        return mapToResponse(property, true);
    }

    @Transactional
    public void deleteSavedProperty(Long userId, Long propertyId) {
        log.info("Deleting saved property: {} for user: {}", propertyId, userId);
        SavedProperty property = savedPropertyRepository.findByIdAndUserId(propertyId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Saved property not found"));
        savedPropertyRepository.delete(property);
        log.info("Property deleted successfully");
    }

    @Transactional(readOnly = true)
    public boolean isPropertySaved(Long userId, String address) {
        return savedPropertyRepository.existsByUserIdAndAddress(userId, address);
    }

    private SavedPropertyResponse mapToResponse(SavedProperty property, boolean includeFullAnalysis) {
        SavedPropertyResponse.SavedPropertyResponseBuilder builder = SavedPropertyResponse.builder()
                .id(property.getId())
                .address(property.getAddress())
                .city(property.getCity())
                .latitude(property.getLatitude())
                .longitude(property.getLongitude())
                .overallScore(property.getOverallScore())
                .hasDealbreakers(property.getHasDealbreakers())
                .analyzedAt(property.getAnalyzedAt())
                .createdAt(property.getCreatedAt());

        if (includeFullAnalysis && property.getAnalysisSnapshot() != null) {
            AnalysisSnapshot snapshot = property.getAnalysisSnapshot();
            builder.scoreBreakdown(snapshot.getScoreBreakdown());
            builder.amenitiesByCategory(snapshot.getAmenitiesByCategory());
            builder.dealbreakers(snapshot.getDealbreakers());
        }

        return builder.build();
    }

    private String extractCityFromAddress(String address) {
        // Simple city extraction: split by comma and take second-to-last part
        // Example: "123 Main St, San Francisco, CA 94102" -> "San Francisco"
        String[] parts = address.split(",");
        if (parts.length >= 2) {
            return parts[parts.length - 2].trim();
        }
        return "Unknown";
    }
}
