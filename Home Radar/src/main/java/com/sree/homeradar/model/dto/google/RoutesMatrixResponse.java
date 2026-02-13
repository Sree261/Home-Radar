package com.sree.homeradar.model.dto.google;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

/**
 * Response element from Google Routes API - Compute Route Matrix.
 *
 * API Endpoint: POST https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix
 *
 * NOTE: The Routes API returns a STREAM of JSON objects (one per origin-destination pair),
 * not a single JSON array. Each element is a separate JSON object.
 *
 * Example response element:
 * {
 *   "originIndex": 0,
 *   "destinationIndex": 0,
 *   "status": {},
 *   "condition": "ROUTE_EXISTS",
 *   "distanceMeters": 45200,
 *   "duration": "2520s"
 * }
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class RoutesMatrixResponse {

    /**
     * Index of the origin in the request (0-based).
     */
    private Integer originIndex;

    /**
     * Index of the destination in the request (0-based).
     */
    private Integer destinationIndex;

    /**
     * Status of the route calculation.
     */
    private Status status;

    /**
     * Condition of the route.
     * ROUTE_EXISTS, ROUTE_NOT_FOUND
     */
    private String condition;

    /**
     * Distance in meters.
     */
    private Integer distanceMeters;

    /**
     * Duration as string (e.g., "2520s").
     * NOTE: This is a string with 's' suffix, not an integer!
     */
    private String duration;

    /**
     * Static duration (without traffic).
     */
    private String staticDuration;

    public boolean isSuccess() {
        return "ROUTE_EXISTS".equals(condition);
    }

    /**
     * Get duration in seconds (parses the "123s" format).
     */
    public int getDurationSeconds() {
        if (duration == null || duration.isEmpty()) {
            return 0;
        }
        // Remove 's' suffix and parse
        String durationStr = duration.replace("s", "");
        try {
            return Integer.parseInt(durationStr);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    /**
     * Get duration in minutes (rounded).
     */
    public int getDurationMinutes() {
        return (int) Math.round(getDurationSeconds() / 60.0);
    }

    /**
     * Get distance in kilometers.
     */
    public double getDistanceKm() {
        return distanceMeters != null ? distanceMeters / 1000.0 : 0;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Status {
        private Integer code;
        private String message;
    }
}
