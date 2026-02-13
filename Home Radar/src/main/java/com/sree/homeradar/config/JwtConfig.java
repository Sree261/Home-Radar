package com.sree.homeradar.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for JWT authentication.
 * Loaded from application.yml under 'jwt' prefix.
 */
@Data
@Configuration
@ConfigurationProperties(prefix = "jwt")
public class JwtConfig {

    private String secret;
    private long expiration;           // Token expiration in milliseconds
    private long refreshExpiration;    // Refresh token expiration in milliseconds
}
