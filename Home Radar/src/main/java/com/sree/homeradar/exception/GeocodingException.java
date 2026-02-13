package com.sree.homeradar.exception;

/**
 * Exception thrown when geocoding fails.
 * This could be due to:
 * - Invalid address
 * - API quota exceeded
 * - Network issues
 * - Google Maps API errors
 */
public class GeocodingException extends RuntimeException {

    public GeocodingException(String message) {
        super(message);
    }

    public GeocodingException(String message, Throwable cause) {
        super(message, cause);
    }
}
