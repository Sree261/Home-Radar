package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a nearby amenity found during property analysis.
 * Contains all info needed for scoring, map plotting, and display.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AmenityResult {

    private String placeId;          // Google Place ID
    private String name;
    private String type;             // e.g., "school", "hospital"
    private String category;         // Grouping category
    private String address;
    private Coordinates coordinates;

    // Distance & Travel
    private double distance;         // Straight-line distance in meters
    private TravelInfo walkingTime;
    private TravelInfo drivingTime;
    private TravelInfo transitTime;

    // Quality indicators
    private Double rating;           // 1.0 - 5.0
    private Integer reviewCount;

    // External Links
    private String googleMapsUrl;    // URL to view place in Google Maps

    // Scoring
    private boolean isClosest;       // True if closest of its type
    private double score;            // 0-100, calculated by ScoringService

    /**
     * Travel time and distance for a specific mode.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TravelInfo {
        private int durationSeconds;
        private int durationMinutes;
        private Integer distanceMeters;
        private String durationText;     // "15 min"
        private String distanceText;     // "1.2 km"

        public static TravelInfo fromSeconds(int seconds, Integer meters) {
            int minutes = (int) Math.ceil(seconds / 60.0);
            return TravelInfo.builder()
                    .durationSeconds(seconds)
                    .durationMinutes(minutes)
                    .distanceMeters(meters)
                    .durationText(formatDuration(minutes))
                    .distanceText(formatDistance(meters))
                    .build();
        }

        private static String formatDuration(int minutes) {
            if (minutes < 60) {
                return minutes + " min";
            }
            int hours = minutes / 60;
            int mins = minutes % 60;
            return mins > 0 ? hours + " hr " + mins + " min" : hours + " hr";
        }

        private static String formatDistance(Integer meters) {
            if (meters == null) return null;
            if (meters < 1000) {
                return meters + " m";
            }
            return String.format("%.1f km", meters / 1000.0);
        }
    }
}
