package com.sree.homeradar.model.dto.google;

import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * Request body for Google Places API (New) - Nearby Search.
 *
 * API Endpoint: POST https://places.googleapis.com/v1/places:searchNearby
 *
 * Example request:
 * {
 *   "includedTypes": ["school"],
 *   "maxResultCount": 20,
 *   "locationRestriction": {
 *     "circle": {
 *       "center": { "latitude": 37.4224, "longitude": -122.0842 },
 *       "radius": 5000.0
 *     }
 *   }
 * }
 */
@Data
@Builder
public class PlacesSearchRequest {

    /**
     * Place types to include (e.g., "school", "hospital", "restaurant").
     * Full list: https://developers.google.com/maps/documentation/places/web-service/place-types
     */
    private List<String> includedTypes;

    /**
     * Place types to exclude.
     */
    private List<String> excludedTypes;

    /**
     * Maximum number of results (1-20, default 20).
     */
    private Integer maxResultCount;

    /**
     * Location restriction (required).
     */
    private LocationRestriction locationRestriction;

    /**
     * Rank results by distance or prominence.
     * DISTANCE or POPULARITY
     */
    private String rankPreference;

    @Data
    @Builder
    public static class LocationRestriction {
        private Circle circle;
    }

    @Data
    @Builder
    public static class Circle {
        private LatLng center;
        private Double radius;  // In meters
    }

    @Data
    @Builder
    public static class LatLng {
        private Double latitude;
        private Double longitude;
    }

    /**
     * Convenience factory method to create a nearby search request.
     */
    public static PlacesSearchRequest nearbySearch(
            double latitude,
            double longitude,
            double radiusMeters,
            String... types) {

        return PlacesSearchRequest.builder()
                .includedTypes(List.of(types))
                .maxResultCount(20)
                .rankPreference("DISTANCE")
                .locationRestriction(LocationRestriction.builder()
                        .circle(Circle.builder()
                                .center(LatLng.builder()
                                        .latitude(latitude)
                                        .longitude(longitude)
                                        .build())
                                .radius(radiusMeters)
                                .build())
                        .build())
                .build();
    }
}
