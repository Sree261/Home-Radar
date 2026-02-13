package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Groups amenities by category for map display.
 * Used in PlacesResponse for organized map plotting.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryPlaces {

    private String category;
    private List<AmenityResult> items;
}
