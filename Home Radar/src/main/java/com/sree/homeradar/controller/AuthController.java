package com.sree.homeradar.controller;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.sree.homeradar.model.dto.AuthResponse;
import com.sree.homeradar.model.dto.GoogleAuthRequest;
import com.sree.homeradar.model.dto.LoginRequest;
import com.sree.homeradar.model.dto.RegisterRequest;
import com.sree.homeradar.model.entity.AuthProvider;
import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.repository.UserRepository;
import com.sree.homeradar.security.JwtTokenProvider;
import com.sree.homeradar.service.GoogleTokenVerifier;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * Authentication Controller - handles login and registration.
 *
 * ENDPOINTS:
 * ==========
 * POST /api/auth/register - Create new user account
 * POST /api/auth/login    - Authenticate and get JWT token
 * POST /api/auth/google   - Google OAuth login/register
 *
 * All endpoints are PUBLIC (no authentication required).
 * After successful login/register, client receives a JWT token
 * to use for subsequent authenticated requests.
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final GoogleTokenVerifier googleTokenVerifier;

    /**
     * Register a new user.
     *
     * Flow:
     * 1. Validate request (email format, password length)
     * 2. Check if email already exists
     * 3. Hash password with BCrypt
     * 4. Save user to database
     * 5. Generate JWT token
     * 6. Return token to client
     *
     * @param request Contains email, password, name
     * @return AuthResponse with JWT token
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        log.info("Registration attempt for email: {}", request.getEmail());

        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("Registration failed - email already exists: {}", request.getEmail());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Email already registered");
        }

        // Create new user
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))  // Hash password!
                .name(request.getName())
                .authProvider(AuthProvider.LOCAL)  // Local registration (not OAuth)
                .emailVerified(false)
                .build();

        // Save to database
        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getEmail());

        // Generate JWT token
        // We need to create a UserDetails object for token generation
        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(savedUser.getEmail())
                .password(savedUser.getPassword())
                .authorities("ROLE_USER")
                .build();

        String token = jwtTokenProvider.generateToken(userDetails);

        // Return response with token
        AuthResponse response = AuthResponse.builder()
                .token(token)
                .email(savedUser.getEmail())
                .name(savedUser.getName())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Authenticate user and return JWT token.
     *
     * Flow:
     * 1. Validate request
     * 2. Authenticate with AuthenticationManager
     *    - Loads user from database
     *    - Compares passwords using BCrypt
     * 3. If successful, generate JWT token
     * 4. Return token to client
     *
     * @param request Contains email and password
     * @return AuthResponse with JWT token
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        try {
            // Authenticate the user
            // This calls UserDetailsService.loadUserByUsername() internally
            // and compares passwords using BCryptPasswordEncoder
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            // Get the authenticated user details
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();

            // Generate JWT token
            String token = jwtTokenProvider.generateToken(userDetails);

            // Get user info for response
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            log.info("User logged in successfully: {}", user.getEmail());

            // Return response with token
            AuthResponse response = AuthResponse.builder()
                    .token(token)
                    .email(user.getEmail())
                    .name(user.getName())
                    .build();

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            log.warn("Login failed - bad credentials for email: {}", request.getEmail());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");
        }
    }

    /**
     * Get current authenticated user's info.
     *
     * This is a protected endpoint - requires valid JWT.
     * Useful for checking if token is still valid and getting user info.
     *
     * @param authentication Injected by Spring Security (from SecurityContext)
     * @return Current user's info
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(AuthResponse.builder()
                .email(user.getEmail())
                .name(user.getName())
                .build());
    }

    /**
     * Google OAuth login/register.
     *
     * Flow:
     * 1. Verify Google ID token with Google
     * 2. Extract user info from token payload
     * 3. Check if user exists by OAuth ID + provider
     * 4. If exists: return existing user (login)
     * 5. If not exists: check if email already registered with LOCAL
     * 6. If LOCAL exists: return 409 conflict error
     * 7. If email free: create new OAuth user (register)
     * 8. Generate JWT token and return
     *
     * @param request Contains Google ID token from frontend
     * @return AuthResponse with JWT token
     */
    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(@Valid @RequestBody GoogleAuthRequest request) {
        try {
            log.info("Google OAuth login attempt");

            // Verify the Google ID token and extract payload
            GoogleIdToken.Payload payload = googleTokenVerifier.verify(request.getIdToken());

            // Extract user information from Google payload
            String googleId = payload.getSubject();  // Google's unique user ID
            String email = (String) payload.get("email");
            String name = (String) payload.get("name");
            Boolean emailVerified = Boolean.TRUE.equals(payload.getEmailVerified());

            log.info("Google token verified for email: {}", email);

            // Try to find existing user by OAuth ID and provider
            Optional<User> existingOAuthUser = userRepository.findByOauthIdAndAuthProvider(
                    googleId, AuthProvider.GOOGLE);

            User user;

            if (existingOAuthUser.isPresent()) {
                // Returning user - OAuth account already exists
                user = existingOAuthUser.get();
                log.info("Returning Google user found: {}", user.getEmail());

            } else {
                // New Google user - check if email already registered with different provider
                Optional<User> existingEmailUser = userRepository.findByEmail(email);

                if (existingEmailUser.isPresent() &&
                        existingEmailUser.get().getAuthProvider() != AuthProvider.GOOGLE) {
                    // Email exists with LOCAL provider - conflict
                    log.warn("Email conflict: {} already registered with {} provider",
                            email, existingEmailUser.get().getAuthProvider());
                    return ResponseEntity
                            .status(HttpStatus.CONFLICT)
                            .body("An account with this email already exists. Please sign in with your email and password.");
                }

                // Create new OAuth user
                user = User.builder()
                        .email(email)
                        .password(null)  // No password for OAuth users
                        .name(name != null ? name : email.split("@")[0])  // Use name or email prefix
                        .authProvider(AuthProvider.GOOGLE)
                        .oauthId(googleId)
                        .emailVerified(emailVerified)
                        .build();

                user = userRepository.save(user);
                log.info("New Google user created: {}", user.getEmail());
            }

            // Generate JWT token
            UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                    .username(user.getEmail())
                    .password(user.getPassword() != null ? user.getPassword() : "")
                    .authorities("ROLE_USER")
                    .build();

            String token = jwtTokenProvider.generateToken(userDetails);

            // Return response with token
            AuthResponse response = AuthResponse.builder()
                    .token(token)
                    .email(user.getEmail())
                    .name(user.getName())
                    .build();

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            log.error("Google OAuth login failed: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid Google ID token");
        } catch (Exception e) {
            log.error("Unexpected error during Google OAuth login: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("An error occurred during Google authentication");
        }
    }
}
