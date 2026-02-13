package com.sree.homeradar.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sree.homeradar.config.GoogleMapsConfig;
import com.sree.homeradar.model.dto.Coordinates;
import com.sree.homeradar.model.dto.google.RoutesMatrixRequest;
import com.sree.homeradar.model.dto.google.RoutesMatrixResponse;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Service for calculating route distances using Google Routes API.
 *
 * ROUTES API (replaces Distance Matrix):
 * ======================================
 * - POST requests with JSON body
 * - Authentication via X-Goog-Api-Key header
 * - Field masks via X-Goog-FieldMask header
 * - Returns STREAMED response (multiple JSON objects)
 *
 * TRAVEL MODES:
 * =============
 * - DRIVE: Driving directions
 * - WALK: Walking directions
 * - BICYCLE: Cycling directions
 * - TWO_WHEELER: Motorcycle/scooter
 * - TRANSIT: Public transportation (requires departure_time)
 *
 * ROUTING PREFERENCES:
 * ====================
 * - TRAFFIC_UNAWARE: Ignore traffic (fastest)
 * - TRAFFIC_AWARE: Consider current traffic
 * - TRAFFIC_AWARE_OPTIMAL: Best routes considering traffic
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RoutesService {

    private final RestClient googleMapsRestClient;
    private final GoogleMapsConfig googleMapsConfig;
    private final ObjectMapper objectMapper;

    /**
     * Calculate distances from one origin to multiple destinations.
     *
     * @param origin       Starting point
     * @param destinations List of destination coordinates
     * @param travelMode   DRIVE, WALK, BICYCLE, TRANSIT
     * @return List of route results (one per destination)
     */
    @Retry(name = "google-maps")
    @CircuitBreaker(name = "google-maps", fallbackMethod = "calculateDistancesFallback")
    public List<RouteResult> calculateDistances(
            Coordinates origin,
            List<Coordinates> destinations,
            TravelMode travelMode) {

        if (destinations.isEmpty()) {
            return Collections.emptyList();
        }

        log.info("Calculating {} distances from ({}, {}) using {}",
                destinations.size(), origin.getLat(), origin.getLon(), travelMode);

        // Convert to coordinate arrays for the request
        List<double[]> destCoords = destinations.stream()
                .map(c -> new double[]{c.getLat(), c.getLon()})
                .toList();

        RoutesMatrixRequest request = RoutesMatrixRequest.create(
                origin.getLat(),
                origin.getLon(),
                destCoords,
                travelMode.name()
        );

        // Routes API returns newline-delimited JSON (streaming)
        String responseBody = googleMapsRestClient.post()
                .uri(googleMapsConfig.getRoutes().getUrl())
                .header("X-Goog-Api-Key", googleMapsConfig.getApiKey())
                .header("X-Goog-FieldMask", googleMapsConfig.getRoutes().getFieldMask())
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(String.class);

        if (responseBody == null || responseBody.isBlank()) {
            log.warn("Empty response from Routes API");
            return Collections.emptyList();
        }

        // Parse the JSON array response
        List<RouteResult> results = parseRoutesResponse(responseBody, destinations);

        log.info("Calculated {} route distances", results.size());
        return results;
    }

    /**
     * Calculate distance between two points.
     */
    public RouteResult calculateDistance(
            Coordinates origin,
            Coordinates destination,
            TravelMode travelMode) {

        List<RouteResult> results = calculateDistances(
                origin,
                List.of(destination),
                travelMode
        );

        return results.isEmpty() ? null : results.get(0);
    }

    /**
     * Parse the JSON array response from Routes API.
     *
     * Routes API returns a JSON array of route elements.
     */
    private List<RouteResult> parseRoutesResponse(
            String responseBody,
            List<Coordinates> destinations) {

        List<RouteResult> results = new ArrayList<>();

        try {
            // Parse as JSON array
            RoutesMatrixResponse[] elements = objectMapper.readValue(
                    responseBody, RoutesMatrixResponse[].class);

            for (RoutesMatrixResponse element : elements) {
                if (element.isSuccess() && element.getDestinationIndex() != null) {
                    int destIndex = element.getDestinationIndex();
                    Coordinates dest = destIndex < destinations.size()
                            ? destinations.get(destIndex) : null;

                    results.add(RouteResult.builder()
                            .destination(dest)
                            .distanceMeters(element.getDistanceMeters())
                            .durationSeconds(element.getDurationSeconds())
                            .durationMinutes(element.getDurationMinutes())
                            .distanceKm(element.getDistanceKm())
                            .success(true)
                            .build());
                }
            }
        } catch (JsonProcessingException e) {
            log.error("Failed to parse Routes API response: {}", e.getMessage());
        }

        return results;
    }

    /**
     * Fallback when circuit breaker is open.
     */
    @SuppressWarnings("unused")
    private List<RouteResult> calculateDistancesFallback(
            Coordinates origin,
            List<Coordinates> destinations,
            TravelMode travelMode,
            Throwable t) {
        log.error("Routes API fallback triggered: {}", t.getMessage());
        return Collections.emptyList();
    }

    /**
     * Travel modes supported by Routes API.
     */
    public enum TravelMode {
        DRIVE,
        WALK,
        BICYCLE,
        TWO_WHEELER,
        TRANSIT
    }

    /**
     * Result of a route calculation.
     */
    @lombok.Data
    @lombok.Builder
    public static class RouteResult {
        private Coordinates destination;
        private Integer distanceMeters;
        private int durationSeconds;
        private int durationMinutes;
        private double distanceKm;
        private boolean success;

        /**
         * Get formatted duration string (e.g., "12 min", "1 hr 5 min").
         */
        public String getFormattedDuration() {
            if (durationMinutes < 60) {
                return durationMinutes + " min";
            }
            int hours = durationMinutes / 60;
            int mins = durationMinutes % 60;
            return mins > 0 ? hours + " hr " + mins + " min" : hours + " hr";
        }

        /**
         * Get formatted distance string (e.g., "5.2 km", "800 m").
         */
        public String getFormattedDistance() {
            if (distanceMeters != null && distanceMeters < 1000) {
                return distanceMeters + " m";
            }
            return String.format("%.1f km", distanceKm);
        }
    }
}
