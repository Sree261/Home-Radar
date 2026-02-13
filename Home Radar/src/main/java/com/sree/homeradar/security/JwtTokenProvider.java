package com.sree.homeradar.security;

import com.sree.homeradar.config.JwtConfig;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

/**
 * JWT Token Provider - handles all JWT operations.
 *
 * This class is responsible for:
 * 1. Generating JWT tokens after successful authentication
 * 2. Validating tokens on each request
 * 3. Extracting information (claims) from tokens
 *
 * HOW IT WORKS:
 * =============
 *
 * Token Generation:
 *   User logs in → AuthController → JwtTokenProvider.generateToken()
 *                                         ↓
 *                                   Creates JWT with:
 *                                   - subject (email)
 *                                   - issued at (now)
 *                                   - expiration (now + 24 hours)
 *                                   - signature (HMAC-SHA256)
 *
 * Token Validation:
 *   Request comes in → JwtAuthenticationFilter → JwtTokenProvider.validateToken()
 *                                                       ↓
 *                                                 Checks:
 *                                                 - Is signature valid?
 *                                                 - Is token expired?
 *                                                 - Is token well-formed?
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final JwtConfig jwtConfig;

    /**
     * Get the signing key from the configured secret.
     *
     * The secret string is converted to a SecretKey object that JJWT uses
     * for HMAC-SHA256 signing and verification.
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtConfig.getSecret().getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Generate a JWT token for an authenticated user.
     *
     * @param userDetails The authenticated user's details
     * @return JWT token string (e.g., "eyJhbGciOiJIUzI1NiIs...")
     *
     * The generated token contains:
     * - Header: {"alg": "HS256", "typ": "JWT"}
     * - Payload: {"sub": "user@email.com", "iat": 1234567890, "exp": 1234654290}
     * - Signature: HMAC-SHA256 of header.payload with secret key
     */
    public String generateToken(UserDetails userDetails) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtConfig.getExpiration());

        String token = Jwts.builder()
                .subject(userDetails.getUsername())  // "sub" claim - the user's email
                .issuedAt(now)                       // "iat" claim - when token was created
                .expiration(expiryDate)              // "exp" claim - when token expires
                .signWith(getSigningKey())           // Sign with our secret key
                .compact();                          // Build the token string

        log.debug("Generated JWT token for user: {}", userDetails.getUsername());
        return token;
    }

    /**
     * Extract the username (email) from a token.
     *
     * @param token The JWT token
     * @return The username/email stored in the token's "sub" claim
     */
    public String getUsernameFromToken(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Extract the expiration date from a token.
     *
     * @param token The JWT token
     * @return The expiration date
     */
    public Date getExpirationFromToken(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    /**
     * Extract a specific claim from the token.
     *
     * Claims are the payload fields (sub, iat, exp, etc.)
     * This is a generic method that can extract any claim.
     *
     * @param token The JWT token
     * @param claimsResolver Function to extract the desired claim
     * @return The extracted claim value
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    /**
     * Parse the token and extract all claims (payload).
     *
     * This is where the actual JWT parsing happens:
     * 1. Split token into header.payload.signature
     * 2. Verify signature using our secret key
     * 3. Decode and return the claims
     *
     * @param token The JWT token
     * @return All claims from the token's payload
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())  // Use our secret to verify signature
                .build()
                .parseSignedClaims(token)     // Parse and verify the token
                .getPayload();                // Get the claims (payload)
    }

    /**
     * Validate a JWT token.
     *
     * Checks:
     * 1. Signature - Was the token created with our secret key?
     * 2. Expiration - Is the token still valid (not expired)?
     * 3. Format - Is the token properly formed?
     *
     * @param token The JWT token to validate
     * @return true if valid, false otherwise
     */
    public boolean validateToken(String token) {
        try {
            // This will throw an exception if token is invalid
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);

            log.debug("JWT token is valid");
            return true;

        } catch (SignatureException ex) {
            // Signature doesn't match - token was tampered with
            log.error("Invalid JWT signature: {}", ex.getMessage());
        } catch (MalformedJwtException ex) {
            // Token format is wrong (not a valid JWT)
            log.error("Invalid JWT token: {}", ex.getMessage());
        } catch (ExpiredJwtException ex) {
            // Token has expired
            log.error("JWT token is expired: {}", ex.getMessage());
        } catch (UnsupportedJwtException ex) {
            // Token uses unsupported algorithm
            log.error("JWT token is unsupported: {}", ex.getMessage());
        } catch (IllegalArgumentException ex) {
            // Token is empty or null
            log.error("JWT claims string is empty: {}", ex.getMessage());
        }

        return false;
    }

    /**
     * Check if a token is expired.
     *
     * @param token The JWT token
     * @return true if expired, false if still valid
     */
    public boolean isTokenExpired(String token) {
        try {
            Date expiration = getExpirationFromToken(token);
            return expiration.before(new Date());
        } catch (ExpiredJwtException ex) {
            return true;
        }
    }
}
