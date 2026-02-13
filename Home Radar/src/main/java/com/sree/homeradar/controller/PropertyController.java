package com.sree.homeradar.controller;

import com.sree.homeradar.model.dto.*;
import com.sree.homeradar.model.entity.Priority;
import com.sree.homeradar.model.entity.UserPreference;
import com.sree.homeradar.service.PropertyAnalysisService;
import com.sree.homeradar.service.PropertyAnalysisService.PropertyAnalysisResult;
import com.sree.homeradar.service.ScoringService.CategoryScore;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Property Analysis Controller.
 *
 * ENDPOINTS:
 * ==========
 * POST /api/property/analyze - Full property analysis with scoring
 *
 * All endpoints require authentication.
 */
@Slf4j
@RestController
@RequestMapping("/api/property")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyAnalysisService propertyAnalysisService;

    /**
     * Analyze a property based on nearby amenities.
     *
     * Flow:
     * 1. Geocode address → coordinates
     * 2. Find nearby places for each amenity type (parallel)
     * 3. Filter by user criteria (distance, rating, reviews)
     * 4. Calculate scores (linear scoring, weighted by priority)
     * 5. Optionally fetch travel times
     * 6. Return comprehensive analysis
     *
     * @param request Property address and preferences
     * @return Analysis result with scores and amenities
     */
    @PostMapping("/analyze")
    public ResponseEntity<PropertyAnalysisResponse> analyzeProperty(
            @Valid @RequestBody PropertyAnalysisRequest request) {

        log.info("Property analysis request for: {}", request.getAddress());

        // Convert request preferences to UserPreference entities
        List<UserPreference> preferences = request.getPreferences().stream()
                .map(this::toUserPreference)
                .toList();

        // Run analysis
        PropertyAnalysisResult result = propertyAnalysisService.analyzeProperty(
                request.getAddress(),
                preferences,
                Boolean.TRUE.equals(request.getIncludeTravelTimes())
        );

        // Convert to response DTO
        PropertyAnalysisResponse response = toResponse(result);

        log.info("Analysis complete. Score: {}, Dealbreakers: {}",
                response.getOverallScore(), response.getDealbreakers());

        return ResponseEntity.ok(response);
    }

    /**
     * Quick endpoint to just get nearby places (no scoring).
     * Useful for map display.
     */
    @PostMapping("/places")
    public ResponseEntity<Map<String, List<AmenityResult>>> getPlaces(
            @Valid @RequestBody PropertyAnalysisRequest request) {

        log.info("Places request for: {}", request.getAddress());

        List<UserPreference> preferences = request.getPreferences().stream()
                .map(this::toUserPreference)
                .toList();

        PropertyAnalysisResult result = propertyAnalysisService.analyzeProperty(
                request.getAddress(),
                preferences,
                false  // No travel times for quick endpoint
        );

        return ResponseEntity.ok(result.getAmenitiesByCategory());
    }

    /**
     * Convert request preference to UserPreference entity.
     */
    private UserPreference toUserPreference(PropertyAnalysisRequest.PreferenceInput input) {
        return UserPreference.builder()
                .amenityType(input.getAmenityType())
                .priority(input.getPriority() != null ? input.getPriority() : Priority.IMPORTANT)
                .maxDistance(input.getMaxDistance() != null ? input.getMaxDistance() : 5000)
                .minRating(input.getMinRating())
                .minReviews(input.getMinReviews())
                .build();
    }

    /**
     * Convert service result to response DTO.
     */
    private PropertyAnalysisResponse toResponse(PropertyAnalysisResult result) {
        List<ScoreBreakdown> breakdown = result.getScore().getCategoryScores().stream()
                .map(this::toScoreBreakdown)
                .toList();

        int totalAmenities = result.getAmenitiesByCategory().values().stream()
                .mapToInt(List::size)
                .sum();

        return PropertyAnalysisResponse.builder()
                .address(result.getAddress())
                .coordinates(result.getCoordinates())
                .overallScore(result.getScore().getOverallScore())
                .hasDealbreakers(result.getScore().isHasDealbreakers())
                .dealbreakers(result.getScore().getDealbreakers())
                .scoreBreakdown(breakdown)
                .amenitiesByCategory(result.getAmenitiesByCategory())
                .totalAmenitiesFound(totalAmenities)
                .categoriesSearched(result.getAmenitiesByCategory().size())
                .build();
    }

    /**
     * Convert category score to breakdown DTO.
     */
    private ScoreBreakdown toScoreBreakdown(CategoryScore cs) {
        ScoreBreakdown.ScoreBreakdownBuilder builder = ScoreBreakdown.builder()
                .category(cs.getAmenityType())
                .priority(cs.getPriority())
                .score(cs.getScore())
                .weight(cs.getWeight())
                .found(cs.isFound())
                .message(cs.getMessage());

        if (cs.getClosestPlace() != null) {
            AmenityResult place = cs.getClosestPlace();
            builder.closestPlaceName(place.getName())
                    .closestDistance(place.getDistance())
                    .closestRating(place.getRating())
                    .closestReviews(place.getReviewCount());

            if (place.getWalkingTime() != null) {
                builder.walkingTime(place.getWalkingTime().getDurationText());
            }
            if (place.getDrivingTime() != null) {
                builder.drivingTime(place.getDrivingTime().getDurationText());
            }
        }

        return builder.build();
    }
}
