package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.sree.homeradar.model.dto.AmenityResult;
import com.sree.homeradar.model.dto.ScoreBreakdown;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedPropertyResponse {

    private Long id;
    private String address;
    private String city;
    private Double latitude;
    private Double longitude;
    private Integer overallScore;
    private Boolean hasDealbreakers;
    private LocalDateTime analyzedAt;
    private LocalDateTime createdAt;

    // Optional fields for detail view
    private List<ScoreBreakdown> scoreBreakdown;
    private Map<String, List<AmenityResult>> amenitiesByCategory;
    private List<String> dealbreakers;
}
