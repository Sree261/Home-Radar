package com.sree.homeradar.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.DeserializationFeature;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * Application configuration for HTTP clients and common beans.
 *
 * WHY RestClient over RestTemplate?
 * =================================
 * - RestClient is the modern replacement (Spring 6.1+)
 * - Fluent API: restClient.get().uri(...).retrieve().body(...)
 * - Better error handling with status handlers
 * - Full Spring integration (observability, interceptors)
 * - RestTemplate is in maintenance mode
 *
 * WHY not WebClient?
 * ==================
 * - WebClient is reactive (Mono/Flux) - steeper learning curve
 * - Overkill for simple HTTP calls
 * - We use Virtual Threads for parallelism instead
 */
@Slf4j
@Configuration
public class AppConfig {

    /**
     * RestClient for Google Maps API calls.
     *
     * Configured with:
     * - Connection timeout: 5 seconds
     * - Read timeout: 10 seconds
     * - Base error handling
     */
    @Bean
    public RestClient googleMapsRestClient() {
        // Configure timeouts
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(10));

        return RestClient.builder()
                .requestFactory(factory)
                .defaultStatusHandler(
                    status -> status.is4xxClientError() || status.is5xxServerError(),
                    (request, response) -> {
                        log.error("Google Maps API error: {} - {}",
                                response.getStatusCode(),
                                response.getStatusText());
                    }
                )
                .build();
    }

    /**
     * ObjectMapper for JSON serialization/deserialization.
     *
     * Used by RoutesService to parse streaming JSON responses.
     */
    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        // Ignore unknown properties in responses
        mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        return mapper;
    }
}
