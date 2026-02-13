package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Complete response for property analysis.
 * Contains the property info, overall score, breakdown, and all nearby amenities.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyAnalysisResponse {

    // Property info
    private String address;
    private Coordinates coordinates;

    // Overall score
    private double overallScore;               // 0-100
    private boolean hasDealbreakers;
    private List<String> dealbreakers;         // List of MUST_HAVE amenities not found

    // Score breakdown by category
    private List<ScoreBreakdown> scoreBreakdown;

    // All amenities found (for map display)
    private Map<String, List<AmenityResult>> amenitiesByCategory;

    // Summary stats
    private int totalAmenitiesFound;
    private int categoriesSearched;
}
