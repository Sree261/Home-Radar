package com.sree.homeradar.model.dto.google;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

/**
 * Response from Google Places API (New).
 *
 * API Endpoint: https://places.googleapis.com/v1/places:searchNearby
 * Method: POST
 *
 * NEW API DIFFERENCES:
 * ====================
 * - POST request with JSON body (not GET with query params)
 * - Uses field masks to control response (X-Goog-FieldMask header)
 * - Different response structure (places[] instead of results[])
 * - Location uses latitude/longitude (not lat/lng)
 * - displayName object instead of name string
 *
 * Example response:
 * {
 *   "places": [{
 *     "id": "ChIJ...",
 *     "displayName": { "text": "Central Park", "languageCode": "en" },
 *     "location": { "latitude": 40.78, "longitude": -73.96 },
 *     "rating": 4.8,
 *     "types": ["park", "point_of_interest"]
 *   }]
 * }
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class PlacesResponse {

    private List<Place> places;

    public boolean hasResults() {
        return places != null && !places.isEmpty();
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Place {

        private String id;  // Place ID (was place_id)

        private DisplayName displayName;

        private String formattedAddress;

        private Location location;

        private Double rating;

        private Integer userRatingCount;  // Was user_ratings_total

        private RegularOpeningHours regularOpeningHours;

        private String businessStatus;

        private List<String> types;

        private PriceLevel priceLevel;

        // Convenience method to get name as string
        public String getName() {
            return displayName != null ? displayName.getText() : null;
        }
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DisplayName {
        private String text;
        private String languageCode;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Location {
        private double latitude;
        private double longitude;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class RegularOpeningHours {
        private Boolean openNow;
        private List<String> weekdayDescriptions;
    }

    /**
     * Price level enum matching Google's values.
     */
    public enum PriceLevel {
        PRICE_LEVEL_UNSPECIFIED,
        PRICE_LEVEL_FREE,
        PRICE_LEVEL_INEXPENSIVE,
        PRICE_LEVEL_MODERATE,
        PRICE_LEVEL_EXPENSIVE,
        PRICE_LEVEL_VERY_EXPENSIVE
    }
}
