package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.AmenityResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Service for generating Google Maps URLs for places.
 *
 * Uses the Google Maps URL scheme:
 * https://www.google.com/maps/search/?api=1&query=PLACE_NAME&query_place_id=PLACE_ID
 */
@Slf4j
@Service
public class GoogleMapsUrlService {

    private static final String MAPS_SEARCH_URL =
            "https://www.google.com/maps/search/?api=1&query=%s&query_place_id=%s";

    /**
     * Generate a Google Maps URL for a place.
     *
     * @param placeName Name of the place (will be URL-encoded)
     * @param placeId   Google Place ID
     * @return Google Maps URL, or null if placeId is null/blank
     */
    public String generateMapsUrl(String placeName, String placeId) {
        if (placeId == null || placeId.isBlank()) {
            return null;
        }
        String encodedName = URLEncoder.encode(
                placeName != null ? placeName : "Place",
                StandardCharsets.UTF_8
        );
        return String.format(MAPS_SEARCH_URL, encodedName, placeId);
    }

    /**
     * Enrich an AmenityResult with its Google Maps URL.
     *
     * @param amenity The amenity to enrich
     * @return The same amenity instance (for chaining)
     */
    public AmenityResult addMapsUrl(AmenityResult amenity) {
        String url = generateMapsUrl(amenity.getName(), amenity.getPlaceId());
        amenity.setGoogleMapsUrl(url);
        return amenity;
    }
}
