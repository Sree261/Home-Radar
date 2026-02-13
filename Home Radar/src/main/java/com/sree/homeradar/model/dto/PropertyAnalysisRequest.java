package com.sree.homeradar.model.dto;

import com.sree.homeradar.model.entity.Priority;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request for property analysis.
 *
 * Example:
 * {
 *   "address": "123 Main St, San Francisco, CA",
 *   "includeTravelTimes": true,
 *   "preferences": [
 *     { "amenityType": "school", "priority": "MUST_HAVE", "maxDistance": 2000 },
 *     { "amenityType": "hospital", "priority": "IMPORTANT", "maxDistance": 5000, "minRating": 4.0 }
 *   ]
 * }
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyAnalysisRequest {

    @NotBlank(message = "Address is required")
    private String address;

    /**
     * Whether to fetch travel times (walking, driving) for closest places.
     * Slower and uses more API quota if true.
     */
    @Builder.Default
    private Boolean includeTravelTimes = false;

    /**
     * Amenity preferences for scoring.
     * If empty, user's saved preferences will be used.
     */
    @Valid
    @NotEmpty(message = "At least one preference is required")
    private List<PreferenceInput> preferences;

    /**
     * Input for a single amenity preference.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PreferenceInput {

        @NotBlank(message = "Amenity type is required")
        private String amenityType;

        @Builder.Default
        private Priority priority = Priority.IMPORTANT;

        @Builder.Default
        private Integer maxDistance = 5000;  // meters

        private Double minRating;        // 1.0 - 5.0, null = no filter

        private Integer minReviews;      // null = no filter
    }
}
