package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Wrapper for the full analysis snapshot stored in the database.
 * This class maps directly to the JSONB column in the SavedProperty entity.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisSnapshot {

    private List<ScoreBreakdown> scoreBreakdown;
    private Map<String, List<AmenityResult>> amenitiesByCategory;
    private List<String> dealbreakers;
}
