package com.sree.homeradar.config;

import com.sree.homeradar.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Security Configuration for HomeRadar.
 *
 * This class configures:
 * 1. Which endpoints are public vs protected
 * 2. How passwords are encoded (BCrypt)
 * 3. How authentication works (JWT)
 * 4. Disables unnecessary features (CSRF, sessions)
 *
 * KEY CONCEPTS:
 * =============
 *
 * SecurityFilterChain:
 * Defines the security rules. Which URLs need auth, which don't.
 *
 * AuthenticationProvider:
 * Tells Spring Security HOW to authenticate users.
 * We use DaoAuthenticationProvider which uses UserDetailsService +
 * PasswordEncoder.
 *
 * AuthenticationManager:
 * The main entry point for authentication. AuthController uses this.
 *
 * BCryptPasswordEncoder:
 * Hashes passwords securely. Never store plain text passwords!
 *
 * CSRF (Cross-Site Request Forgery):
 * Protection against malicious websites making requests on behalf of users.
 * Not needed for stateless JWT APIs - disabled here.
 *
 * SessionCreationPolicy.STATELESS:
 * Don't create HTTP sessions. Each request is independent (contains JWT).
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final UserDetailsService userDetailsService;

    /**
     * Configure the security filter chain.
     *
     * This is the main security configuration method.
     * It defines:
     * - Which endpoints are public
     * - Which endpoints require authentication
     * - Where JWT filter sits in the chain
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Enable CORS with our configuration
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // Disable CSRF - not needed for stateless JWT APIs
                // CSRF protection is for browser-based apps with cookies
                .csrf(AbstractHttpConfigurer::disable)

                // Configure endpoint authorization
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints - no authentication required
                        .requestMatchers(
                                "/api/auth/**", // Login, register
                                "/api/categories", // View amenity categories (public)
                                "/api/categories/defaults",
                                "/error", // Error pages
                                "/actuator/health" // Health check for Docker
                        ).permitAll()

                        // All other endpoints require authentication
                        .anyRequest().authenticated())

                // Stateless session management
                // Don't create HTTP sessions - we use JWT
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Set our authentication provider
                .authenticationProvider(authenticationProvider())

                // Add JWT filter BEFORE the default UsernamePasswordAuthenticationFilter
                // This ensures JWT is checked first
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Password encoder using BCrypt.
     *
     * BCrypt is a strong hashing algorithm that:
     * - Automatically adds salt (prevents rainbow table attacks)
     * - Is intentionally slow (prevents brute force attacks)
     * - Includes work factor (can be increased as CPUs get faster)
     *
     * Example:
     * Input: "password123"
     * Output: "$2a$10$N9qo8uLOickgx2ZMRZoMy.MqrqL2XuE0WvOl0C/..."
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Authentication provider using DAO (Database Access Object).
     *
     * This tells Spring Security:
     * - Use UserDetailsService to load users from database
     * - Use BCryptPasswordEncoder to verify passwords
     */
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService);

        // Use BCrypt to verify passwords
        authProvider.setPasswordEncoder(passwordEncoder());

        return authProvider;
    }

    /**
     * Authentication manager bean.
     *
     * Used by AuthController to authenticate login requests.
     *
     * When AuthController calls authenticationManager.authenticate():
     * 1. AuthenticationManager delegates to AuthenticationProvider
     * 2. AuthenticationProvider uses UserDetailsService to load user
     * 3. AuthenticationProvider uses PasswordEncoder to verify password
     * 4. Returns authenticated user or throws exception
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * CORS Configuration for frontend requests.
     *
     * CORS (Cross-Origin Resource Sharing) allows the frontend (localhost:3000)
     * to make requests to the backend (localhost:8080).
     *
     * Without this, browsers block cross-origin requests for security.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // Allow requests from any source (needed for dynamic Cloud Run URLs)
        // Using setAllowedOriginPatterns("*") allows credentials + wildcard
        configuration.setAllowedOriginPatterns(List.of("*"));

        // Allow common HTTP methods
        configuration.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));

        // Allow all headers (including Authorization for JWT)
        configuration.setAllowedHeaders(List.of("*"));

        // Allow credentials (cookies, authorization headers)
        configuration.setAllowCredentials(true);

        // How long the browser should cache the CORS response (1 hour)
        configuration.setMaxAge(3600L);

        // Apply this configuration to all endpoints
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
