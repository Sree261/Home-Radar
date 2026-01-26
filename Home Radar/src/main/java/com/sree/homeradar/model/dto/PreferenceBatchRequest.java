package com.sree.homeradar.model.dto;

import com.sree.homeradar.model.entity.Priority;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for batch saving user preferences.
 * Supports upsert semantics - existing preferences are updated, new ones created.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PreferenceBatchRequest {

    @NotEmpty(message = "Preferences list cannot be empty")
    @Valid
    private List<PreferenceItem> preferences;

    /**
     * Single preference item within a batch request.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PreferenceItem {

        @NotBlank(message = "Amenity type is required")
        private String amenityType;

        @NotNull(message = "Priority is required")
        private Priority priority;

        @Min(value = 100, message = "Distance must be at least 100m")
        @Max(value = 50000, message = "Distance cannot exceed 50km")
        @Builder.Default
        private Integer maxDistance = 5000;

        @Min(value = 1, message = "Minimum rating must be at least 1")
        @Max(value = 5, message = "Minimum rating cannot exceed 5")
        private Double minRating;

        @Min(value = 0, message = "Minimum reviews cannot be negative")
        private Integer minReviews;
    }
}
