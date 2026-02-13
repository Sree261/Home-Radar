package com.sree.homeradar.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for Google Maps/Places APIs.
 * Loaded from application.yml under 'google.maps' prefix.
 *
 * YAML Structure:
 * google:
 *   maps:
 *     api-key: YOUR_API_KEY
 *     geocoding:
 *       url: https://maps.googleapis.com/maps/api/geocode/json
 *     places:
 *       url: https://places.googleapis.com/v1/places:searchNearby
 *       details-url: https://places.googleapis.com/v1/places/
 *     routes:
 *       url: https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix
 *
 * API VERSIONS:
 * =============
 * - Geocoding: Legacy API (no new version available)
 * - Places: New API (places.googleapis.com)
 * - Routes: New API replacing Distance Matrix (routes.googleapis.com)
 */
@Data
@Configuration
@ConfigurationProperties(prefix = "google.maps")
public class GoogleMapsConfig {

    private String apiKey;
    private Geocoding geocoding = new Geocoding();
    private Places places = new Places();
    private Routes routes = new Routes();

    @Data
    public static class Geocoding {
        private String url = "https://maps.googleapis.com/maps/api/geocode/json";
    }

    @Data
    public static class Places {
        // New Places API endpoints
        private String url = "https://places.googleapis.com/v1/places:searchNearby";
        private String detailsUrl = "https://places.googleapis.com/v1/places/";
        private String textSearchUrl = "https://places.googleapis.com/v1/places:searchText";
        private int defaultRadius = 5000;  // 5km default search radius in meters
        private int maxResults = 20;       // Max results per request (1-20)

        /**
         * Default field mask for nearby search.
         * Controls which fields are returned (and billing).
         */
        private String fieldMask = "places.id,places.displayName,places.location,places.rating," +
                "places.userRatingCount,places.types,places.formattedAddress,places.businessStatus";
    }

    @Data
    public static class Routes {
        // New Routes API (replaces Distance Matrix)
        private String url = "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix";

        /**
         * Default field mask for route matrix.
         */
        private String fieldMask = "originIndex,destinationIndex,duration,distanceMeters,status,condition";
    }
}
