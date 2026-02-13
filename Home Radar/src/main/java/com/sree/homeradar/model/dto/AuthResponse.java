package com.sree.homeradar.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response returned after successful login/registration.
 *
 * Example:
 * {
 *   "token": "eyJhbGciOiJIUzI1NiIs...",
 *   "tokenType": "Bearer",
 *   "email": "john@example.com",
 *   "name": "John Doe"
 * }
 *
 * Client uses this token in subsequent requests:
 * Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;

    @Builder.Default
    private String tokenType = "Bearer";

    private String email;
    private String name;
}
