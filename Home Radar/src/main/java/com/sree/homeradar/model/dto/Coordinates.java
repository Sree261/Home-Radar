package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents geographic coordinates (latitude/longitude).
 * Used throughout the app for property and amenity locations.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Coordinates {
    private double lat;
    private double lon;
}
