package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.AmenityResult;
import com.sree.homeradar.model.entity.Priority;
import com.sree.homeradar.model.entity.UserPreference;
import lombok.Builder;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Service for calculating property scores based on nearby amenities.
 *
 * SCORING LOGIC:
 * ==============
 * 1. For each amenity preference, find the closest qualifying place
 * 2. Calculate distance score: 100 at 0m, 0 at maxDistance (linear)
 * 3. Aggregate using weighted average based on priority
 *
 * HANDLING MISSING AMENITIES:
 * ===========================
 * - MUST_HAVE: score=0, flagged as dealbreaker
 * - IMPORTANT: score=0, included in calculation
 * - NICE_TO_HAVE: excluded from calculation entirely
 */
@Slf4j
@Service
public class ScoringService {

    /**
     * Calculate the overall property score.
     *
     * @param preferences     User's amenity preferences
     * @param amenitiesByType Map of amenity type -> list of found places
     * @return PropertyScore with overall score and breakdown
     */
    public PropertyScore calculatePropertyScore(
            List<UserPreference> preferences,
            Map<String, List<AmenityResult>> amenitiesByType) {

        List<CategoryScore> categoryScores = new ArrayList<>();
        List<String> dealbreakers = new ArrayList<>();

        double totalWeightedScore = 0;
        double totalWeight = 0;

        for (UserPreference pref : preferences) {
            String type = pref.getAmenityType();
            List<AmenityResult> places = amenitiesByType.getOrDefault(type, List.of());

            // Filter by rating and reviews
            List<AmenityResult> qualifying = filterPlaces(places, pref);

            CategoryScore catScore;

            if (qualifying.isEmpty()) {
                // No qualifying place found
                catScore = handleMissingAmenity(pref);

                if (pref.getPriority() == Priority.MUST_HAVE) {
                    dealbreakers.add(type);
                }
            } else {
                // Use closest qualifying place
                AmenityResult closest = qualifying.get(0); // Already sorted by distance
                double score = calculateDistanceScore(closest.getDistance(), pref.getMaxDistance());

                // Update the amenity result with score
                closest.setScore(score);
                closest.setClosest(true);

                catScore = CategoryScore.builder()
                        .amenityType(type)
                        .priority(pref.getPriority())
                        .score(score)
                        .weight(pref.getWeight())
                        .closestPlace(closest)
                        .found(true)
                        .build();
            }

            categoryScores.add(catScore);

            // Include in weighted calculation (except NICE_TO_HAVE when missing)
            if (catScore.isFound() || pref.shouldPenalizeIfMissing()) {
                totalWeightedScore += catScore.getScore() * catScore.getWeight();
                totalWeight += catScore.getWeight();
            }
        }

        // Calculate final score
        double finalScore = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;

        return PropertyScore.builder()
                .overallScore(Math.round(finalScore * 10) / 10.0) // Round to 1 decimal
                .categoryScores(categoryScores)
                .dealbreakers(dealbreakers)
                .hasDealbreakers(!dealbreakers.isEmpty())
                .build();
    }

    /**
     * Calculate score based on distance using LINEAR formula.
     *
     * Score = 100 × (1 - distance/maxDistance)
     *
     * - At distance=0: score=100
     * - At distance=maxDistance: score=0
     * - Linear decrease between
     */
    public double calculateDistanceScore(double distance, double maxDistance) {
        if (distance <= 0) {
            return 100.0;
        }
        if (distance >= maxDistance) {
            return 0.0;
        }

        return 100.0 * (1.0 - distance / maxDistance);
    }

    /**
     * Filter places by user's distance, rating, and review requirements.
     */
    private List<AmenityResult> filterPlaces(List<AmenityResult> places, UserPreference pref) {
        return places.stream()
                .filter(p -> {
                    // Filter by distance
                    if (p.getDistance() > pref.getMaxDistance()) {
                        return false;
                    }
                    // Filter by minimum rating
                    if (pref.getMinRating() != null && p.getRating() != null
                            && p.getRating() < pref.getMinRating()) {
                        return false;
                    }
                    // Filter by minimum reviews
                    if (pref.getMinReviews() != null && p.getReviewCount() != null
                            && p.getReviewCount() < pref.getMinReviews()) {
                        return false;
                    }
                    return true;
                })
                .toList();
    }

    /**
     * Handle case when no amenity of requested type is found.
     */
    private CategoryScore handleMissingAmenity(UserPreference pref) {
        return CategoryScore.builder()
                .amenityType(pref.getAmenityType())
                .priority(pref.getPriority())
                .score(0.0)
                .weight(pref.getWeight())
                .closestPlace(null)
                .found(false)
                .message(pref.getPriority() == Priority.MUST_HAVE
                        ? "DEALBREAKER: No " + pref.getAmenityType() + " found within " + pref.getMaxDistance() + "m"
                        : "No " + pref.getAmenityType() + " found within " + pref.getMaxDistance() + "m")
                .build();
    }

    /**
     * Overall property score result.
     */
    @Data
    @Builder
    public static class PropertyScore {
        private double overallScore;           // 0-100
        private List<CategoryScore> categoryScores;
        private List<String> dealbreakers;     // MUST_HAVE amenities not found
        private boolean hasDealbreakers;
    }

    /**
     * Score breakdown for a single amenity category.
     */
    @Data
    @Builder
    public static class CategoryScore {
        private String amenityType;
        private Priority priority;
        private double score;                  // 0-100
        private int weight;
        private AmenityResult closestPlace;    // null if not found
        private boolean found;
        private String message;                // Optional message (e.g., "DEALBREAKER")
    }
}
