package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response for the /analyze/places endpoint.
 * Optimized for map plotting with bounds and grouped places.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlacesResponse {

    private Coordinates propertyCoordinates;
    private List<CategoryPlaces> places;
    private Bounds bounds;  // For map viewport

    /**
     * Map bounds for auto-fitting the viewport.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Bounds {
        private Coordinates northEast;
        private Coordinates southWest;
    }
}
