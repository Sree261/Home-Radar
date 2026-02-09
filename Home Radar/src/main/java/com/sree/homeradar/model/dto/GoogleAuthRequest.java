package com.sree.homeradar.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for Google OAuth authentication.
 *
 * The frontend uses Google Identity Services to obtain an ID token client-side,
 * then sends it to the backend for verification and JWT generation.
 *
 * Example request:
 * {
 *   "idToken": "eyJhbGciOiJSUzI1NiIs..."
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GoogleAuthRequest {

    @NotBlank(message = "ID token is required")
    private String idToken;
}
