package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.AmenityResult;
import com.sree.homeradar.model.dto.Coordinates;
import com.sree.homeradar.model.entity.UserPreference;
import com.sree.homeradar.service.RoutesService.RouteResult;
import com.sree.homeradar.service.RoutesService.TravelMode;
import com.sree.homeradar.service.ScoringService.PropertyScore;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Orchestrates the complete property analysis flow.
 *
 * FLOW:
 * =====
 * 1. Geocode address → coordinates
 * 2. For each user preference, find nearby places (parallel via Virtual Threads)
 * 3. Filter places by user criteria (rating, reviews)
 * 4. Calculate scores using ScoringService
 * 5. Optionally fetch travel times for closest places
 * 6. Return comprehensive analysis result
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PropertyAnalysisService {

    private final GeocodingService geocodingService;
    private final PlacesService placesService;
    private final ScoringService scoringService;
    private final RoutesService routesService;
    private final GoogleMapsUrlService googleMapsUrlService;

    /**
     * Analyze a property based on user preferences.
     *
     * @param address     Property address to analyze
     * @param preferences User's amenity preferences
     * @param includeTravelTimes Whether to fetch travel times (slower, costs more)
     * @return Complete analysis result
     */
    public PropertyAnalysisResult analyzeProperty(
            String address,
            List<UserPreference> preferences,
            boolean includeTravelTimes) {

        log.info("Starting property analysis for: {}", address);

        // Step 1: Geocode address
        Coordinates propertyLocation = geocodingService.geocode(address);
        log.info("Geocoded to: ({}, {})", propertyLocation.getLat(), propertyLocation.getLon());

        // Step 2: Extract amenity types and max distances
        List<String> amenityTypes = preferences.stream()
                .map(UserPreference::getAmenityType)
                .toList();

        int maxRadius = preferences.stream()
                .mapToInt(UserPreference::getMaxDistance)
                .max()
                .orElse(5000);

        // Step 3: Find nearby places (parallel)
        Map<String, List<AmenityResult>> amenitiesByType = placesService.findNearbyPlacesParallel(
                propertyLocation,
                amenityTypes,
                maxRadius
        );

        // Step 4: Filter places by user preferences (rating, reviews, distance)
        Map<String, List<AmenityResult>> filteredAmenities = filterAmenities(amenitiesByType, preferences);

        // Step 4.5: Enrich with Google Maps URLs
        filteredAmenities.values().stream()
                .flatMap(List::stream)
                .forEach(googleMapsUrlService::addMapsUrl);

        // Step 5: Calculate scores
        PropertyScore score = scoringService.calculatePropertyScore(preferences, filteredAmenities);

        // Step 6: Optionally fetch travel times for closest places
        if (includeTravelTimes) {
            enrichWithTravelTimes(propertyLocation, score);
        }

        log.info("Analysis complete. Score: {}, Dealbreakers: {}",
                score.getOverallScore(), score.getDealbreakers());

        return PropertyAnalysisResult.builder()
                .address(address)
                .coordinates(propertyLocation)
                .score(score)
                .amenitiesByCategory(filteredAmenities)
                .build();
    }

    /**
     * Filter amenities based on user preferences (distance, rating, reviews).
     */
    private Map<String, List<AmenityResult>> filterAmenities(
            Map<String, List<AmenityResult>> amenitiesByType,
            List<UserPreference> preferences) {

        Map<String, UserPreference> prefByType = preferences.stream()
                .collect(Collectors.toMap(UserPreference::getAmenityType, p -> p));

        return amenitiesByType.entrySet().stream()
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        entry -> {
                            UserPreference pref = prefByType.get(entry.getKey());
                            if (pref == null) {
                                return entry.getValue();
                            }
                            return entry.getValue().stream()
                                    .filter(a -> a.getDistance() <= pref.getMaxDistance())
                                    .filter(a -> pref.getMinRating() == null
                                            || a.getRating() == null
                                            || a.getRating() >= pref.getMinRating())
                                    .filter(a -> pref.getMinReviews() == null
                                            || a.getReviewCount() == null
                                            || a.getReviewCount() >= pref.getMinReviews())
                                    .toList();
                        }
                ));
    }

    /**
     * Enrich closest places with walking/driving/transit times.
     */
    private void enrichWithTravelTimes(Coordinates origin, PropertyScore score) {
        List<AmenityResult> closestPlaces = score.getCategoryScores().stream()
                .filter(cs -> cs.getClosestPlace() != null)
                .map(ScoringService.CategoryScore::getClosestPlace)
                .toList();

        if (closestPlaces.isEmpty()) {
            return;
        }

        List<Coordinates> destinations = closestPlaces.stream()
                .map(AmenityResult::getCoordinates)
                .toList();

        try {
            // Get walking times
            List<RouteResult> walkingResults = routesService.calculateDistances(
                    origin, destinations, TravelMode.WALK);

            // Get driving times
            List<RouteResult> drivingResults = routesService.calculateDistances(
                    origin, destinations, TravelMode.DRIVE);

            // Enrich amenities with travel times
            for (int i = 0; i < closestPlaces.size(); i++) {
                AmenityResult place = closestPlaces.get(i);

                if (i < walkingResults.size() && walkingResults.get(i).isSuccess()) {
                    RouteResult walk = walkingResults.get(i);
                    place.setWalkingTime(AmenityResult.TravelInfo.fromSeconds(
                            walk.getDurationSeconds(), walk.getDistanceMeters()));
                }

                if (i < drivingResults.size() && drivingResults.get(i).isSuccess()) {
                    RouteResult drive = drivingResults.get(i);
                    place.setDrivingTime(AmenityResult.TravelInfo.fromSeconds(
                            drive.getDurationSeconds(), drive.getDistanceMeters()));
                }
            }
        } catch (Exception e) {
            log.warn("Failed to fetch travel times: {}", e.getMessage());
        }
    }

    /**
     * Complete property analysis result.
     */
    @Data
    @Builder
    public static class PropertyAnalysisResult {
        private String address;
        private Coordinates coordinates;
        private PropertyScore score;
        private Map<String, List<AmenityResult>> amenitiesByCategory;
    }
}
