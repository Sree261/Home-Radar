package com.sree.homeradar.model.dto;

import com.sree.homeradar.model.entity.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Breakdown of score calculation for a single amenity category.
 * Helps users understand how the overall score was computed.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScoreBreakdown {

    private String category;
    private Priority priority;
    private double score;              // 0-100
    private int weight;
    private boolean found;             // Was a qualifying place found?
    private String message;            // e.g., "DEALBREAKER: No school found"

    // Closest place details (null if not found)
    private String closestPlaceName;
    private Double closestDistance;    // meters
    private Double closestRating;
    private Integer closestReviews;

    // Travel times (null if not fetched)
    private String walkingTime;        // "15 min"
    private String drivingTime;        // "5 min"
}
