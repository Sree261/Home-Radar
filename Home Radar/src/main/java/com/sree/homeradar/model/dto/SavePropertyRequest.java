package com.sree.homeradar.model.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class SavePropertyRequest {

    @NotBlank(message = "Address is required")
    private String address;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    @NotNull(message = "Overall score is required")
    private Integer overallScore;

    @NotNull(message = "Has dealbreakers flag is required")
    private Boolean hasDealbreakers;

    private List<String> dealbreakers;

    @Valid
    private List<ScoreBreakdown> scoreBreakdown;

    @Valid
    private Map<String, List<AmenityResult>> amenitiesByCategory;

    private LocalDateTime analyzedAt;
}
