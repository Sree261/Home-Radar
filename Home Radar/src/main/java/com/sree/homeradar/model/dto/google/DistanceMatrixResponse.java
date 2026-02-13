package com.sree.homeradar.model.dto.google;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

/**
 * Response from Google Distance Matrix API.
 *
 * API Endpoint: https://maps.googleapis.com/maps/api/distancematrix/json
 *
 * Calculates travel distance and time between origins and destinations.
 *
 * Example response:
 * {
 *   "status": "OK",
 *   "rows": [{
 *     "elements": [{
 *       "status": "OK",
 *       "distance": { "text": "5.2 km", "value": 5200 },
 *       "duration": { "text": "12 mins", "value": 720 }
 *     }]
 *   }]
 * }
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class DistanceMatrixResponse {

    private String status;
    private List<Row> rows;

    @JsonProperty("origin_addresses")
    private List<String> originAddresses;

    @JsonProperty("destination_addresses")
    private List<String> destinationAddresses;

    @JsonProperty("error_message")
    private String errorMessage;

    public boolean isSuccess() {
        return "OK".equals(status);
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Row {
        private List<Element> elements;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Element {
        private String status;
        private TextValue distance;
        private TextValue duration;

        @JsonProperty("duration_in_traffic")
        private TextValue durationInTraffic;

        public boolean isSuccess() {
            return "OK".equals(status);
        }
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class TextValue {
        private String text;   // Human readable: "5.2 km", "12 mins"
        private int value;     // Machine value: meters, seconds
    }
}
