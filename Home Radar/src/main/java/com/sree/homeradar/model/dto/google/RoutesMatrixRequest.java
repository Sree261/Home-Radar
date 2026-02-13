package com.sree.homeradar.model.dto.google;

import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * Request body for Google Routes API - Compute Route Matrix.
 *
 * API Endpoint: POST https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix
 *
 * This API replaces the legacy Distance Matrix API with:
 * - Better pricing model
 * - More features (traffic, tolls, waypoints)
 * - Streaming response support
 *
 * Example request:
 * {
 *   "origins": [{ "waypoint": { "location": { "latLng": { "latitude": 37.4, "longitude": -122.0 }}}}],
 *   "destinations": [{ "waypoint": { "location": { "latLng": { "latitude": 37.7, "longitude": -122.4 }}}}],
 *   "travelMode": "DRIVE",
 *   "routingPreference": "TRAFFIC_AWARE"
 * }
 */
@Data
@Builder
public class RoutesMatrixRequest {

    private List<RouteMatrixOrigin> origins;
    private List<RouteMatrixDestination> destinations;

    /**
     * Travel mode: DRIVE, BICYCLE, WALK, TWO_WHEELER, TRANSIT
     */
    private String travelMode;

    /**
     * Routing preference: TRAFFIC_UNAWARE, TRAFFIC_AWARE, TRAFFIC_AWARE_OPTIMAL
     */
    private String routingPreference;

    @Data
    @Builder
    public static class RouteMatrixOrigin {
        private Waypoint waypoint;
    }

    @Data
    @Builder
    public static class RouteMatrixDestination {
        private Waypoint waypoint;
    }

    @Data
    @Builder
    public static class Waypoint {
        private Location location;
    }

    @Data
    @Builder
    public static class Location {
        private LatLng latLng;
    }

    @Data
    @Builder
    public static class LatLng {
        private Double latitude;
        private Double longitude;
    }

    /**
     * Convenience factory for creating a simple origin-to-destinations request.
     */
    public static RoutesMatrixRequest create(
            double originLat, double originLng,
            List<double[]> destinationCoords,
            String travelMode) {

        RouteMatrixOrigin origin = RouteMatrixOrigin.builder()
                .waypoint(Waypoint.builder()
                        .location(Location.builder()
                                .latLng(LatLng.builder()
                                        .latitude(originLat)
                                        .longitude(originLng)
                                        .build())
                                .build())
                        .build())
                .build();

        List<RouteMatrixDestination> destinations = destinationCoords.stream()
                .map(coord -> RouteMatrixDestination.builder()
                        .waypoint(Waypoint.builder()
                                .location(Location.builder()
                                        .latLng(LatLng.builder()
                                                .latitude(coord[0])
                                                .longitude(coord[1])
                                                .build())
                                        .build())
                                .build())
                        .build())
                .toList();

        RoutesMatrixRequest.RoutesMatrixRequestBuilder builder = RoutesMatrixRequest.builder()
                .origins(List.of(origin))
                .destinations(destinations)
                .travelMode(travelMode);

        // Only set routing preference for modes that support it (DRIVE, TWO_WHEELER)
        if ("DRIVE".equals(travelMode) || "TWO_WHEELER".equals(travelMode)) {
            builder.routingPreference("TRAFFIC_AWARE");
        }

        return builder.build();
    }
}
