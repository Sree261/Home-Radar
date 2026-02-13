package com.sree.homeradar.service;

import com.sree.homeradar.config.GoogleMapsConfig;
import com.sree.homeradar.exception.GeocodingException;
import com.sree.homeradar.model.dto.Coordinates;
import com.sree.homeradar.model.dto.google.GeocodingResponse;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Service for geocoding addresses using Google Maps Geocoding API.
 *
 * WHAT IS GEOCODING?
 * ==================
 * Geocoding converts human-readable addresses into geographic coordinates.
 * Example: "1600 Amphitheatre Parkway, Mountain View, CA"
 *       -> { lat: 37.4224764, lon: -122.0842499 }
 *
 * WHY DO WE NEED THIS?
 * ====================
 * 1. User enters an address (string)
 * 2. We need coordinates to search for nearby places
 * 3. Google Places API requires lat/lng, not addresses
 *
 * RESILIENCE:
 * ===========
 * @Retry - Retries failed requests (network glitches)
 * @CircuitBreaker - Stops calling API if it's consistently failing
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GeocodingService {

    private final RestClient googleMapsRestClient;
    private final GoogleMapsConfig googleMapsConfig;

    /**
     * Convert an address to coordinates.
     *
     * @param address The address to geocode (e.g., "123 Main St, City, State")
     * @return Coordinates (lat/lon)
     * @throws GeocodingException if geocoding fails
     */
    @Retry(name = "google-maps")
    @CircuitBreaker(name = "google-maps", fallbackMethod = "geocodeFallback")
    public Coordinates geocode(String address) {
        log.info("Geocoding address: {}", address);

        String url = UriComponentsBuilder.fromUriString(googleMapsConfig.getGeocoding().getUrl())
                .queryParam("address", address)
                .queryParam("key", googleMapsConfig.getApiKey())
                .build()
                .toUriString();

        GeocodingResponse response = googleMapsRestClient.get()
                .uri(url)
                .retrieve()
                .body(GeocodingResponse.class);

        if (response == null || !response.isSuccess()) {
            String errorMsg = response != null ? response.getErrorMessage() : "No response";
            log.error("Geocoding failed for '{}': {}", address, errorMsg);
            throw new GeocodingException("Failed to geocode address: " + address);
        }

        GeocodingResponse.GeocodingResult result = response.getResults().get(0);
        GeocodingResponse.Location location = result.getGeometry().getLocation();

        log.info("Geocoded '{}' -> ({}, {})",
                result.getFormattedAddress(),
                location.getLat(),
                location.getLng());

        return new Coordinates(location.getLat(), location.getLng());
    }

    /**
     * Fallback method when circuit breaker is open.
     * Called when Google Maps API is consistently failing.
     */
    @SuppressWarnings("unused")
    private Coordinates geocodeFallback(String address, Throwable t) {
        log.error("Geocoding fallback triggered for '{}': {}", address, t.getMessage());
        throw new GeocodingException("Geocoding service temporarily unavailable. Please try again later.");
    }
}
