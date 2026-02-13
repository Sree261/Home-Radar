package com.sree.homeradar.security;

import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

/**
 * Implementation of Spring Security's UserDetailsService.
 *
 * This is the bridge between YOUR User entity and Spring Security.
 * Spring Security calls loadUserByUsername() during authentication
 * to get user details from the database.
 *
 * WHY IS THIS NEEDED?
 * ===================
 * Spring Security is a generic framework - it doesn't know:
 * - Where your users are stored (database, LDAP, file, etc.)
 * - What your User entity looks like
 * - How to find a user by username
 *
 * By implementing UserDetailsService, you tell Spring Security:
 * "Here's how to load a user from MY database"
 *
 * FLOW:
 * =====
 * 1. User submits login (email + password)
 * 2. Spring Security calls loadUserByUsername(email)
 * 3. We query database for User with that email
 * 4. We convert User → UserDetails (Spring's format)
 * 5. Spring Security compares submitted password with stored hash
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    /**
     * Load user by username (in our case, email).
     *
     * Called by Spring Security during authentication.
     *
     * @param email The user's email (used as username)
     * @return UserDetails object containing user info for Spring Security
     * @throws UsernameNotFoundException if user not found
     */
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        log.debug("Loading user by email: {}", email);

        // Find user in our database
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.error("User not found with email: {}", email);
                    return new UsernameNotFoundException("User not found with email: " + email);
                });

        log.debug("Found user: {} (provider: {})", user.getEmail(), user.getAuthProvider());

        // Convert our User entity to Spring Security's UserDetails
        // UserDetails is what Spring Security uses internally
        return buildUserDetails(user);
    }

    /**
     * Convert our User entity to Spring Security's UserDetails.
     *
     * UserDetails is an interface that Spring Security understands.
     * It contains:
     * - username (email)
     * - password (hashed)
     * - authorities (roles/permissions)
     * - account status flags
     *
     * @param user Our User entity
     * @return Spring Security UserDetails
     */
    private UserDetails buildUserDetails(User user) {
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())  // Already hashed in database
                .authorities(Collections.singletonList(
                        new SimpleGrantedAuthority("ROLE_USER")  // Default role
                ))
                // Account status flags
                .accountExpired(false)
                .accountLocked(false)
                .credentialsExpired(false)
                .disabled(false)
                .build();
    }
}
