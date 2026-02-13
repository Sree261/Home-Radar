package com.sree.homeradar.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT Authentication Filter - runs on every HTTP request.
 *
 * This filter intercepts all requests and:
 * 1. Checks for JWT token in Authorization header
 * 2. Validates the token
 * 3. Sets up authentication if token is valid
 *
 * EXTENDS OncePerRequestFilter:
 * ============================
 * OncePerRequestFilter guarantees this filter runs exactly once per request.
 * (Some filters might run multiple times due to request forwarding)
 *
 * FLOW:
 * =====
 *
 * Request comes in
 * │
 * ▼
 * Does header contain "Authorization: Bearer xxx"?
 * │
 * ├── No ──► Continue without authentication
 * │
 * ▼ Yes
 * Extract token (remove "Bearer " prefix)
 * │
 * ▼
 * Is token valid? (signature + expiration)
 * │
 * ├── No ──► Continue without authentication (will get 401 if endpoint is
 * protected)
 * │
 * ▼ Yes
 * Extract username from token
 * │
 * ▼
 * Load user from database
 * │
 * ▼
 * Set authentication in SecurityContext
 * │
 * ▼
 * Continue to controller (user is now authenticated)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsServiceImpl userDetailsService;

    /**
     * Main filter method - called for every HTTP request.
     *
     * @param request     The HTTP request
     * @param response    The HTTP response
     * @param filterChain The filter chain (other filters + your controller)
     */
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        try {
            // Step 1: Extract JWT from request header
            String jwt = extractJwtFromRequest(request);

            // Step 2: Validate and process token
            if (StringUtils.hasText(jwt) && jwtTokenProvider.validateToken(jwt)) {

                // Step 3: Extract username (email) from token
                String username = jwtTokenProvider.getUsernameFromToken(jwt);

                // Step 4: Load user details from database
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                // Step 5: Create authentication object
                // UsernamePasswordAuthenticationToken represents an authenticated user
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails, // Principal (the user)
                        null, // Credentials (null - we already verified via JWT)
                        userDetails.getAuthorities() // User's roles/permissions
                );

                // Add request details (IP address, session ID, etc.)
                authentication.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request));

                // Step 6: Set authentication in SecurityContext
                // This is how Spring Security knows the user is authenticated
                SecurityContextHolder.getContext().setAuthentication(authentication);

                log.debug("Set authentication for user: {}", username);
            }

        } catch (Exception ex) {
            log.error("Could not set user authentication: {}", ex.getMessage());
        }

        // Step 7: Continue the filter chain
        // If authentication was set, user is authenticated
        // If not, user is anonymous (will get 401 on protected endpoints)
        filterChain.doFilter(request, response);
    }

    /**
     * Extract JWT token from the Authorization header.
     *
     * Expected format: "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
     *
     * @param request The HTTP request
     * @return The JWT token string, or null if not present
     */
    private String extractJwtFromRequest(HttpServletRequest request) {
        // Get the Authorization header
        String bearerToken = request.getHeader("Authorization");

        // Check if it contains a Bearer token
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            // Remove "Bearer " prefix (7 characters)
            return bearerToken.substring(7);
        }

        return null;
    }
}
