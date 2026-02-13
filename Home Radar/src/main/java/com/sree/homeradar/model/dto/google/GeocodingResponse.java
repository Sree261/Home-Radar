package com.sree.homeradar.model.dto.google;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

/**
 * Response from Google Geocoding API.
 *
 * API Endpoint: https://maps.googleapis.com/maps/api/geocode/json
 *
 * Converts addresses to coordinates (lat/lng).
 *
 * Example response:
 * {
 *   "status": "OK",
 *   "results": [{
 *     "formatted_address": "1600 Amphitheatre Parkway...",
 *     "geometry": {
 *       "location": { "lat": 37.422, "lng": -122.084 }
 *     }
 *   }]
 * }
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class GeocodingResponse {

    private String status;
    private List<GeocodingResult> results;

    @JsonProperty("error_message")
    private String errorMessage;

    public boolean isSuccess() {
        return "OK".equals(status) && results != null && !results.isEmpty();
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class GeocodingResult {

        @JsonProperty("formatted_address")
        private String formattedAddress;

        private Geometry geometry;

        @JsonProperty("place_id")
        private String placeId;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Geometry {
        private Location location;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Location {
        private double lat;
        private double lng;
    }
}
