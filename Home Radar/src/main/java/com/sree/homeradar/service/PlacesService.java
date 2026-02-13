package com.sree.homeradar.service;

import com.sree.homeradar.config.GoogleMapsConfig;
import com.sree.homeradar.model.dto.AmenityResult;
import com.sree.homeradar.model.dto.Coordinates;
import com.sree.homeradar.model.dto.google.PlacesResponse;
import com.sree.homeradar.model.dto.google.PlacesSearchRequest;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/**
 * Service for finding nearby places using Google Places API (New).
 *
 * NEW PLACES API (places.googleapis.com):
 * =======================================
 * - POST requests with JSON body (not GET with query params)
 * - Authentication via X-Goog-Api-Key header (not query param)
 * - Field masks via X-Goog-FieldMask header (controls response & billing)
 * - Different response structure (places[] not results[])
 *
 * VIRTUAL THREADS (Java 21):
 * ==========================
 * We use virtual threads for parallel API calls.
 * If we have 10 amenity types and each API call takes 200ms:
 * - Sequential: 10 × 200ms = 2000ms
 * - Parallel:   max(200ms) = ~200ms (10× faster!)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlacesService {

    private final RestClient googleMapsRestClient;
    private final GoogleMapsConfig googleMapsConfig;

    /**
     * Google Places API type mappings.
     * Maps our category names to Google Places API types.
     *
     * Full list: https://developers.google.com/maps/documentation/places/web-service/place-types
     */
    private static final Map<String, String> CATEGORY_TO_GOOGLE_TYPE = Map.ofEntries(
            Map.entry("school", "school"),
            Map.entry("hospital", "hospital"),
            Map.entry("pharmacy", "pharmacy"),
            Map.entry("supermarket", "supermarket"),
            Map.entry("grocery", "grocery_store"),
            Map.entry("restaurant", "restaurant"),
            Map.entry("cafe", "cafe"),
            Map.entry("gym", "gym"),
            Map.entry("park", "park"),
            Map.entry("bank", "bank"),
            Map.entry("atm", "atm"),
            Map.entry("bus_station", "bus_station"),
            Map.entry("train_station", "train_station"),
            Map.entry("subway_station", "subway_station"),
            Map.entry("transit_station", "transit_station"),
            Map.entry("gas_station", "gas_station"),
            Map.entry("police", "police"),
            Map.entry("fire_station", "fire_station"),
            Map.entry("post_office", "post_office"),
            Map.entry("library", "library"),
            Map.entry("shopping_mall", "shopping_mall"),
            Map.entry("movie_theater", "movie_theater"),
            Map.entry("doctor", "doctor"),
            Map.entry("dentist", "dentist"),
            Map.entry("primary_school", "primary_school"),
            Map.entry("secondary_school", "secondary_school"),
            Map.entry("university", "university")
    );

    /**
     * Find nearby places for multiple categories IN PARALLEL using Virtual Threads.
     *
     * @param center     The center point to search around
     * @param categories List of category names (e.g., ["school", "hospital", "park"])
     * @param radiusMeters Search radius in meters
     * @return Map of category -> list of nearby places
     */
    public Map<String, List<AmenityResult>> findNearbyPlacesParallel(
            Coordinates center,
            List<String> categories,
            int radiusMeters) {

        log.info("Finding nearby places for {} categories within {}m of ({}, {})",
                categories.size(), radiusMeters, center.getLat(), center.getLon());

        Map<String, List<AmenityResult>> results = new HashMap<>();

        // Use Virtual Threads for parallel execution
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {

            // Submit all tasks
            Map<String, Future<List<AmenityResult>>> futures = new HashMap<>();
            for (String category : categories) {
                futures.put(category, executor.submit(() ->
                        findNearbyPlaces(center, category, radiusMeters)
                ));
            }

            // Collect results
            for (Map.Entry<String, Future<List<AmenityResult>>> entry : futures.entrySet()) {
                try {
                    List<AmenityResult> places = entry.getValue().get();
                    results.put(entry.getKey(), places);
                    log.debug("Found {} places for category '{}'", places.size(), entry.getKey());
                } catch (Exception e) {
                    log.error("Failed to fetch places for category '{}': {}",
                            entry.getKey(), e.getMessage());
                    results.put(entry.getKey(), Collections.emptyList());
                }
            }
        }

        log.info("Completed parallel place search. Total results: {}",
                results.values().stream().mapToInt(List::size).sum());

        return results;
    }

    /**
     * Find nearby places for a single category using the NEW Places API.
     *
     * @param center       The center point to search around
     * @param category     Category name (e.g., "school")
     * @param radiusMeters Search radius in meters
     * @return List of nearby places
     */
    @Retry(name = "google-maps")
    @CircuitBreaker(name = "google-maps", fallbackMethod = "findNearbyPlacesFallback")
    public List<AmenityResult> findNearbyPlaces(
            Coordinates center,
            String category,
            int radiusMeters) {

        String googleType = CATEGORY_TO_GOOGLE_TYPE.getOrDefault(category.toLowerCase(), category);

        // Build request body for new Places API
        PlacesSearchRequest request = PlacesSearchRequest.nearbySearch(
                center.getLat(),
                center.getLon(),
                radiusMeters,
                googleType
        );

        log.debug("Calling Places API (New) for type '{}' at ({}, {})",
                googleType, center.getLat(), center.getLon());

        PlacesResponse response = googleMapsRestClient.post()
                .uri(googleMapsConfig.getPlaces().getUrl())
                .header("X-Goog-Api-Key", googleMapsConfig.getApiKey())
                .header("X-Goog-FieldMask", googleMapsConfig.getPlaces().getFieldMask())
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(PlacesResponse.class);

        if (response == null || !response.hasResults()) {
            log.debug("No results found for category '{}'", category);
            return Collections.emptyList();
        }

        // Convert to our AmenityResult format
        List<AmenityResult> amenities = response.getPlaces().stream()
                .map(place -> convertToAmenityResult(place, category, center))
                .sorted(Comparator.comparingDouble(AmenityResult::getDistance))
                .toList();

        // Mark the closest one
        if (!amenities.isEmpty()) {
            amenities.get(0).setClosest(true);
        }

        log.debug("Found {} places for category '{}'", amenities.size(), category);
        return amenities;
    }

    /**
     * Convert Google Places (New) result to our AmenityResult format.
     */
    private AmenityResult convertToAmenityResult(
            PlacesResponse.Place place,
            String category,
            Coordinates center) {

        Coordinates placeCoords = new Coordinates(
                place.getLocation().getLatitude(),
                place.getLocation().getLongitude()
        );

        double distance = calculateDistance(center, placeCoords);

        return AmenityResult.builder()
                .placeId(place.getId())
                .name(place.getName())
                .type(place.getTypes() != null && !place.getTypes().isEmpty()
                        ? place.getTypes().get(0) : category)
                .category(category)
                .address(place.getFormattedAddress())
                .coordinates(placeCoords)
                .distance(distance)
                .rating(place.getRating())
                .reviewCount(place.getUserRatingCount())
                .closest(false)
                .score(0.0)  // Score calculated later by ScoringService
                .build();
    }

    /**
     * Calculate distance between two points using Haversine formula.
     *
     * HAVERSINE FORMULA:
     * ==================
     * Calculates great-circle distance between two points on a sphere.
     * Accurate for most practical purposes (error < 0.5% for distances < 1000km).
     *
     * @return Distance in meters
     */
    private double calculateDistance(Coordinates from, Coordinates to) {
        final double EARTH_RADIUS_METERS = 6_371_000;

        double lat1 = Math.toRadians(from.getLat());
        double lat2 = Math.toRadians(to.getLat());
        double deltaLat = Math.toRadians(to.getLat() - from.getLat());
        double deltaLon = Math.toRadians(to.getLon() - from.getLon());

        double a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2)
                + Math.cos(lat1) * Math.cos(lat2)
                * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_METERS * c;
    }

    /**
     * Fallback when circuit breaker is open.
     */
    @SuppressWarnings("unused")
    private List<AmenityResult> findNearbyPlacesFallback(
            Coordinates center,
            String category,
            int radiusMeters,
            Throwable t) {
        log.error("Places API fallback for '{}': {}", category, t.getMessage());
        return Collections.emptyList();
    }
}
