# Phase 2: Backend - Config & Google Maps - Research

**Researched:** 2026-01-26
**Domain:** Spring Boot REST API, JPA persistence, Google Maps integration
**Confidence:** HIGH

## Summary

Phase 2 requires implementing backend endpoints for persisting user amenity configurations and returning Google Maps URLs for places. The backend is a Spring Boot 4.0.1 application with JPA/PostgreSQL, JWT authentication, and existing user preference infrastructure.

Research reveals that Spring Boot 4.0.1 (released December 2025) is production-ready with 88 bug fixes over 4.0.0. The application already has a robust foundation: UserPreference entity with unique constraint (user_id, amenity_type), JpaRepository with custom queries, JWT-based authentication, and comprehensive security configuration.

For configuration persistence, the standard pattern is batch upsert operations using JPA's save() with proper entity detection or native PostgreSQL ON CONFLICT queries. Hibernate 6.5+ now supports portable ON CONFLICT DO UPDATE syntax, making upserts database-agnostic.

For Google Maps URLs, the standard format is `https://www.google.com/maps/search/?api=1&query=PLACE_NAME&query_place_id=YOUR_PLACE_ID`. Place IDs are already returned by the New Places API and stored in AmenityResult.placeId. No API key is required for Maps URLs, and place IDs should be refreshed if older than 12 months.

**Primary recommendation:** Implement bulk configuration save endpoint using saveAll() with proper validation, return Google Maps URLs by formatting existing place_id values, and follow Spring Boot 4.0 best practices including @Valid validation, @RestControllerAdvice error handling, and @WebMvcTest testing.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Spring Boot | 4.0.1 | REST API framework | Latest GA release (Dec 2025), builds on Spring Framework 7.0 |
| Spring Data JPA | 4.0.x | Data persistence | De facto standard for database operations in Spring |
| PostgreSQL | Latest | Relational database | Already in use, provides JSONB and robust constraint handling |
| Jakarta Bean Validation | 3.x | Input validation | Bundled with Spring Boot, declarative validation |
| Spring Security | 7.0 | Authentication/Authorization | JWT already configured, user context available |
| Hibernate | 6.5+ | JPA implementation | Included with Spring Data JPA, supports ON CONFLICT |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Lombok | Latest | Boilerplate reduction | Already used throughout codebase |
| Jackson | 3.0 | JSON serialization | Default in Spring Boot 4.0, replaces Jackson 2 |
| Resilience4j | Latest | Circuit breaker | Already configured for Google Maps API |
| JUnit 5 | Latest | Testing framework | Standard with Spring Boot |
| MockMvc/RestTestClient | Latest | Controller testing | MockMvc for unit tests, RestTestClient for integration |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Spring Data JPA | Spring Data JDBC | Less overhead but no lazy loading, change tracking |
| Native queries | JPQL/Criteria API | Native SQL is faster for bulk operations, less portable |
| RestTestClient | WebTestClient | WebTestClient requires Spring WebFlux dependency |

**Installation:**
All dependencies already present in pom.xml. Spring Boot 4.0.1 parent POM manages versions.

## Architecture Patterns

### Recommended Project Structure
```
src/main/java/com/sree/homeradar/
├── controller/           # REST endpoints
│   ├── UserPreferenceController.java  # Existing, needs enhancement
│   └── PropertyController.java        # Needs modification for URLs
├── model/
│   ├── dto/             # Request/Response DTOs
│   │   ├── PreferenceBatchSaveRequest.java    # New
│   │   ├── PreferenceBatchSaveResponse.java   # New
│   │   └── AmenityResult.java                 # Modify: add googleMapsUrl
│   └── entity/
│       └── UserPreference.java        # Existing entity
├── service/
│   ├── UserPreferenceService.java     # Enhance with batch operations
│   └── GoogleMapsUrlService.java      # New: URL generation logic
└── exception/
    └── GlobalExceptionHandler.java    # Existing, may need enhancement
```

### Pattern 1: Batch Configuration Save (Upsert Pattern)

**What:** Save or update multiple user preferences in a single transaction with proper conflict handling

**When to use:** User saves configuration with multiple amenity preferences (typical: 5-20 preferences)

**Example:**
```java
// Controller endpoint
@PostMapping("/api/preferences/batch")
@Transactional
public ResponseEntity<List<UserPreference>> saveBatch(
    @Valid @RequestBody PreferenceBatchSaveRequest request,
    @AuthenticationPrincipal UserDetails userDetails) {

    Long userId = getCurrentUserId(userDetails);
    List<UserPreference> preferences = userPreferenceService.saveAll(
        userId,
        request.getPreferences()
    );
    return ResponseEntity.ok(preferences);
}

// Service implementation using JPA save pattern
@Transactional
public List<UserPreference> saveAll(Long userId, List<PreferenceInput> inputs) {
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // Fetch existing preferences for this user
    Map<String, UserPreference> existing = userPreferenceRepository
        .findByUserId(userId)
        .stream()
        .collect(Collectors.toMap(
            UserPreference::getAmenityType,
            Function.identity()
        ));

    // Map inputs to entities (update existing or create new)
    List<UserPreference> toSave = inputs.stream()
        .map(input -> {
            UserPreference pref = existing.getOrDefault(
                input.getAmenityType(),
                UserPreference.builder()
                    .user(user)
                    .amenityType(input.getAmenityType())
                    .build()
            );
            // Update fields
            pref.setPriority(input.getPriority());
            pref.setMaxDistance(input.getMaxDistance());
            pref.setMinRating(input.getMinRating());
            pref.setMinReviews(input.getMinReviews());
            return pref;
        })
        .toList();

    return userPreferenceRepository.saveAll(toSave);
}
```

**Source:** [Implement Update-Or-Insert in Spring Data JPA | Baeldung](https://www.baeldung.com/spring-data-jpa-update-or-insert)

### Pattern 2: Google Maps URL Generation

**What:** Generate shareable Google Maps URLs from place_id

**When to use:** Return place details in API response for frontend map links

**Example:**
```java
// Service for URL generation
@Service
public class GoogleMapsUrlService {

    private static final String MAPS_SEARCH_URL =
        "https://www.google.com/maps/search/?api=1&query=%s&query_place_id=%s";

    /**
     * Generate Google Maps URL for a place.
     *
     * Format: https://www.google.com/maps/search/?api=1&query=PLACE_NAME&query_place_id=PLACE_ID
     *
     * @param placeName Display name (URL encoded)
     * @param placeId Google Place ID
     * @return Formatted Maps URL
     */
    public String generateMapsUrl(String placeName, String placeId) {
        if (placeId == null || placeId.isBlank()) {
            return null;
        }

        String encodedName = URLEncoder.encode(
            placeName != null ? placeName : "Place",
            StandardCharsets.UTF_8
        );

        return String.format(MAPS_SEARCH_URL, encodedName, placeId);
    }

    /**
     * Enrich AmenityResult with Google Maps URL.
     */
    public AmenityResult addMapsUrl(AmenityResult amenity) {
        String url = generateMapsUrl(amenity.getName(), amenity.getPlaceId());
        amenity.setGoogleMapsUrl(url);
        return amenity;
    }
}

// Usage in PropertyAnalysisService
public PropertyAnalysisResult analyzeProperty(...) {
    // ... existing analysis logic ...

    // Enrich results with Maps URLs
    amenitiesByCategory.values().stream()
        .flatMap(List::stream)
        .forEach(googleMapsUrlService::addMapsUrl);

    return result;
}
```

**Source:** [Get Started | Maps URLs | Google for Developers](https://developers.google.com/maps/documentation/urls/get-started)

### Pattern 3: DTO Validation with Groups

**What:** Different validation rules for create vs update operations using validation groups

**When to use:** Same DTO used for different endpoints with different requirements

**Example:**
```java
// Validation groups
public interface Create {}
public interface Update {}

// DTO with grouped validation
@Data
public class PreferenceInput {

    @NotBlank(groups = Create.class)
    private String amenityType;

    @NotNull
    @Enumerated(EnumType.STRING)
    private Priority priority;

    @Min(value = 100, message = "Distance must be at least 100m")
    @Max(value = 50000, message = "Distance cannot exceed 50km")
    private Integer maxDistance;

    @Min(1)
    @Max(5)
    private Double minRating;
}

// Controller using validation groups
@PostMapping
public ResponseEntity<UserPreference> create(
    @Validated(Create.class) @RequestBody PreferenceInput input) {
    // amenityType is required
}

@PutMapping("/{id}")
public ResponseEntity<UserPreference> update(
    @PathVariable Long id,
    @Validated(Update.class) @RequestBody PreferenceInput input) {
    // amenityType not required (using path param)
}
```

**Source:** [Spring Boot and Validation: A Complete Guide with @Valid and @Validated](https://dev.to/gianfcop98/spring-boot-and-validation-a-complete-guide-with-valid-and-validated-471p)

### Anti-Patterns to Avoid

- **N+1 Query Problem:** Loading user separately for each preference. Use batch fetch or load user once
- **Missing @Transactional:** Batch operations without transaction boundary can leave partial saves
- **Exposing Entity Directly:** Controllers returning entity classes instead of DTOs couples API to database
- **Silent Failures:** Catching exceptions and returning 200 OK instead of proper error responses
- **Rebuilding URLs Client-Side:** Frontend should receive ready-to-use URLs, not raw data to format

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Batch upsert logic | Custom merge logic checking existence | JPA saveAll() with proper entity detection | JPA handles merge vs persist, version checking, dirty tracking |
| Input validation | Manual if/else checks in controller | Jakarta Bean Validation (@Valid, @NotNull, @Min) | Declarative, reusable, generates consistent error messages |
| Exception handling | Try-catch in every method | @RestControllerAdvice with @ExceptionHandler | Centralized, consistent error format, reduces boilerplate |
| User authentication | Custom JWT parsing in controller | @AuthenticationPrincipal annotation | Spring Security provides user context automatically |
| URL encoding | Manual string replacement | URLEncoder.encode() with StandardCharsets | Handles edge cases (spaces, special chars, internationalization) |
| Unique constraint violations | Pre-query existence check | Database unique constraint + DataIntegrityViolationException handler | Atomic, thread-safe, no race conditions |

**Key insight:** Spring Boot 4.0 provides mature solutions for common REST API patterns. Custom implementations introduce bugs, maintenance burden, and miss edge cases that framework solutions handle.

## Common Pitfalls

### Pitfall 1: Save vs SaveAll Performance Misconception

**What goes wrong:** Calling save() in a loop instead of saveAll() for batch operations, assuming it's equivalent

**Why it happens:** JPA's save() method looks simple and developers don't realize the performance difference

**How to avoid:**
- Always use saveAll() for multiple entities (single database round-trip with batch insert)
- Configure `spring.jpa.properties.hibernate.jdbc.batch_size=20` for optimal batching
- Enable `spring.jpa.properties.hibernate.order_inserts=true` to group by entity type

**Warning signs:**
- Slow preference save operations (>500ms for 10 preferences)
- Database connection pool exhaustion under load
- High number of INSERT statements in SQL logs

**Source:** [Spring Data JPA Batch Inserts | Baeldung](https://www.baeldung.com/spring-data-jpa-batch-inserts)

### Pitfall 2: Missing Unique Constraint Handling

**What goes wrong:** Attempting to save duplicate (user_id, amenity_type) combinations results in uncaught DataIntegrityViolationException returning 500 instead of meaningful error

**Why it happens:** Developers forget database enforces constraints that aren't in application code

**How to avoid:**
- Add @ExceptionHandler for DataIntegrityViolationException in @RestControllerAdvice
- Check exception cause chain (e.getCause().getCause()) to identify constraint violation
- Return 409 Conflict with specific error message: "Preference for {amenityType} already exists"
- Consider using ON CONFLICT DO UPDATE for idempotent saves

**Warning signs:**
- Generic 500 errors when saving preferences
- ConstraintViolationException in logs
- Frontend can't distinguish validation errors from duplicates

**Example handler:**
```java
@ExceptionHandler(DataIntegrityViolationException.class)
public ResponseEntity<ErrorResponse> handleConstraintViolation(
    DataIntegrityViolationException ex) {

    if (ex.getCause() instanceof ConstraintViolationException) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
            .body(new ErrorResponse("Duplicate preference detected"));
    }
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
        .body(new ErrorResponse("Database constraint violation"));
}
```

**Source:** [How to handle unique constraint violations | Enterprise Craftsmanship](https://enterprisecraftsmanship.com/posts/handling-unique-constraint-violations/)

### Pitfall 3: Incorrect HTTP Status Codes

**What goes wrong:** Returning 200 OK for all responses including errors, validation failures, and not-found scenarios

**Why it happens:** Default ResponseEntity.ok() is convenient but semantically wrong for errors

**How to avoid:**
- 200 OK: Successful GET
- 201 Created: Successful POST creating new resource
- 204 No Content: Successful DELETE
- 400 Bad Request: Validation failure (@Valid)
- 401 Unauthorized: Missing/invalid JWT
- 403 Forbidden: Valid JWT but insufficient permissions
- 404 Not Found: Resource doesn't exist
- 409 Conflict: Unique constraint violation
- 500 Internal Server Error: Unexpected failures only

**Warning signs:**
- Frontend can't distinguish success from failure
- API consumers confused by error responses with 200 status
- Monitoring tools can't detect error rates

**Source:** [REST API Best Practices Every Spring Boot Developer Should Know](https://medium.com/@Nithis_xoxo/rest-api-best-practices-every-spring-boot-developer-should-know-bfca7d053734)

### Pitfall 4: Missing User Authorization Checks

**What goes wrong:** User A can modify User B's preferences by sending their userId in the request

**Why it happens:** JWT authentication proves identity but doesn't check resource ownership

**How to avoid:**
- Extract userId from JWT (@AuthenticationPrincipal UserDetails)
- Use JWT userId, not request body userId
- Verify resource ownership before modifications
- Return 403 Forbidden if user tries to access other user's data

**Warning signs:**
- Security audit flags authorization gaps
- userId appears in request DTOs (should only come from JWT)
- No ownership validation in service layer

**Example:**
```java
// WRONG: Trusts client-provided userId
@PostMapping("/preferences")
public ResponseEntity<?> save(@RequestBody PreferenceRequest request) {
    return ResponseEntity.ok(
        userPreferenceService.save(request.getUserId(), request)
    );
}

// CORRECT: Uses JWT userId
@PostMapping("/preferences")
public ResponseEntity<?> save(
    @RequestBody PreferenceRequest request,
    @AuthenticationPrincipal UserDetails userDetails) {

    Long userId = getCurrentUserId(userDetails);
    return ResponseEntity.ok(
        userPreferenceService.save(userId, request)
    );
}
```

**Source:** [Spring Security With JWT for REST API | Toptal](https://www.toptal.com/spring/spring-security-tutorial)

### Pitfall 5: Place ID Staleness

**What goes wrong:** Storing place_ids long-term and generating URLs with stale IDs that may no longer work

**Why it happens:** Google documentation mentions place IDs can change over time

**How to avoid:**
- Use place_ids immediately (within same request/response cycle)
- Don't store place_ids in database for >12 months
- If storing, include fetched_at timestamp to track age
- Consider refreshing place data periodically

**Warning signs:**
- User reports "Place not found" on Google Maps
- Old analysis results have broken links
- Google Maps API returns INVALID_REQUEST for place_id

**Note:** For this phase, place_ids are ephemeral (analysis results are not persisted), so this is primarily a concern for future phases if results are saved.

**Source:** [Place IDs | Places API | Google for Developers](https://developers.google.com/maps/documentation/places/web-service/place-id)

## Code Examples

Verified patterns from official sources:

### Complete Batch Save Endpoint

```java
/**
 * Controller endpoint for batch saving user preferences.
 * Handles upserts (insert new or update existing).
 */
@RestController
@RequestMapping("/api/preferences")
@RequiredArgsConstructor
public class UserPreferenceController {

    private final UserPreferenceService userPreferenceService;

    /**
     * Save or update multiple preferences in batch.
     *
     * @param request List of preferences to save
     * @param userDetails JWT authenticated user
     * @return Saved preferences
     */
    @PostMapping("/batch")
    public ResponseEntity<List<UserPreference>> saveBatch(
        @Valid @RequestBody PreferenceBatchSaveRequest request,
        @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = extractUserId(userDetails);

        List<UserPreference> saved = userPreferenceService.saveAll(
            userId,
            request.getPreferences()
        );

        return ResponseEntity.ok(saved);
    }

    /**
     * Get all preferences for authenticated user.
     */
    @GetMapping
    public ResponseEntity<List<UserPreference>> getMyPreferences(
        @AuthenticationPrincipal UserDetails userDetails) {

        Long userId = extractUserId(userDetails);
        List<UserPreference> preferences =
            userPreferenceService.findByUserId(userId);

        return ResponseEntity.ok(preferences);
    }

    private Long extractUserId(UserDetails userDetails) {
        // Implementation depends on UserDetails implementation
        // Example: ((CustomUserDetails) userDetails).getUserId()
        throw new UnsupportedOperationException("Extract userId from JWT");
    }
}

// Request DTO
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PreferenceBatchSaveRequest {

    @NotEmpty(message = "Preferences list cannot be empty")
    @Valid
    private List<PreferenceInput> preferences;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PreferenceInput {

        @NotBlank(message = "Amenity type is required")
        private String amenityType;

        @NotNull(message = "Priority is required")
        private Priority priority;

        @Min(value = 100, message = "Distance must be at least 100m")
        @Max(value = 50000, message = "Distance cannot exceed 50km")
        private Integer maxDistance = 5000;

        @Min(value = 1, message = "Minimum rating must be at least 1")
        @Max(value = 5, message = "Minimum rating cannot exceed 5")
        private Double minRating;

        @Min(value = 0, message = "Minimum reviews cannot be negative")
        private Integer minReviews;
    }
}
```

**Source:** [SpringBoot DTO Validation — Good practices](https://medium.com/paysafe-bulgaria/springboot-dto-validation-good-practices-and-breakdown-fee69277b3b0)

### Global Exception Handler

```java
/**
 * Global exception handler for REST API.
 * Provides consistent error responses across all endpoints.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Handle validation errors from @Valid.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(
        MethodArgumentNotValidException ex) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
            errors.put(error.getField(), error.getDefaultMessage())
        );

        log.warn("Validation failed: {}", errors);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse.builder()
                .status(400)
                .error("Validation Failed")
                .message("Invalid input parameters")
                .details(errors)
                .timestamp(LocalDateTime.now())
                .build());
    }

    /**
     * Handle unique constraint violations.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(
        DataIntegrityViolationException ex) {

        log.error("Constraint violation: {}", ex.getMessage());

        // Check if it's a unique constraint violation
        Throwable rootCause = ex.getRootCause();
        if (rootCause instanceof ConstraintViolationException) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ErrorResponse.builder()
                    .status(409)
                    .error("Conflict")
                    .message("Duplicate preference detected")
                    .timestamp(LocalDateTime.now())
                    .build());
        }

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorResponse.builder()
                .status(500)
                .error("Database Error")
                .message("Data integrity violation")
                .timestamp(LocalDateTime.now())
                .build());
    }

    /**
     * Handle resource not found.
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(
        ResourceNotFoundException ex) {

        log.warn("Resource not found: {}", ex.getMessage());

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(ErrorResponse.builder()
                .status(404)
                .error("Not Found")
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .build());
    }
}

// Error response DTO
@Data
@Builder
public class ErrorResponse {
    private int status;
    private String error;
    private String message;
    private Map<String, String> details;
    private LocalDateTime timestamp;
}
```

**Source:** [Avoid These 7 Spring Boot REST API Mistakes](https://medium.com/javarevisited/avoid-these-7-spring-boot-rest-api-mistakes-3631f2718170)

### Controller Test with MockMvc

```java
/**
 * Test UserPreferenceController endpoints.
 * Uses @WebMvcTest for focused controller testing.
 */
@WebMvcTest(UserPreferenceController.class)
@AutoConfigureMockMvc(addFilters = false) // Disable security for testing
class UserPreferenceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserPreferenceService userPreferenceService;

    @Test
    void saveBatch_ValidInput_ReturnsOk() throws Exception {
        // Arrange
        PreferenceBatchSaveRequest request = new PreferenceBatchSaveRequest();
        request.setPreferences(List.of(
            new PreferenceInput("school", Priority.MUST_HAVE, 2000, 4.0, 50)
        ));

        UserPreference saved = UserPreference.builder()
            .id(1L)
            .amenityType("school")
            .priority(Priority.MUST_HAVE)
            .maxDistance(2000)
            .build();

        when(userPreferenceService.saveAll(anyLong(), anyList()))
            .thenReturn(List.of(saved));

        // Act & Assert
        mockMvc.perform(post("/api/preferences/batch")
                .contentType(MediaType.APPLICATION_JSON)
                .content(toJson(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].amenityType").value("school"))
            .andExpect(jsonPath("$[0].priority").value("MUST_HAVE"));
    }

    @Test
    void saveBatch_EmptyList_ReturnsBadRequest() throws Exception {
        // Arrange
        PreferenceBatchSaveRequest request = new PreferenceBatchSaveRequest();
        request.setPreferences(Collections.emptyList());

        // Act & Assert
        mockMvc.perform(post("/api/preferences/batch")
                .contentType(MediaType.APPLICATION_JSON)
                .content(toJson(request)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void saveBatch_InvalidDistance_ReturnsBadRequest() throws Exception {
        // Arrange - distance below minimum
        PreferenceBatchSaveRequest request = new PreferenceBatchSaveRequest();
        request.setPreferences(List.of(
            new PreferenceInput("school", Priority.MUST_HAVE, 50, null, null)
        ));

        // Act & Assert
        mockMvc.perform(post("/api/preferences/batch")
                .contentType(MediaType.APPLICATION_JSON)
                .content(toJson(request)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("Validation Failed"));
    }

    private String toJson(Object obj) throws JsonProcessingException {
        return new ObjectMapper().writeValueAsString(obj);
    }
}
```

**Source:** [Guide to Testing Spring Boot Applications with MockMvc](https://rieckpil.de/guide-to-testing-spring-boot-applications-with-mockmvc/)

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Jackson 2.x | Jackson 3.0 | Spring Boot 4.0 (Nov 2025) | Must use new package names (com.fasterxml vs org.codehaus) |
| WebSecurityConfigurerAdapter | SecurityFilterChain bean | Spring Security 5.7+ | More functional style, easier testing |
| Legacy Places API (GET) | New Places API (POST, JSON) | 2024 | Different request format, field masks required |
| Distance Matrix API | Routes API v2 | 2024 | Better performance, more features |
| MockMvc only | RestTestClient/MockMvcTester | Spring Framework 7.0 (2025) | Unified testing API, better assertions |
| Manual HTTP client config | Auto-configured HTTP Service Clients | Spring Boot 4.0 | Interface-based REST clients |

**Deprecated/outdated:**
- **WebSecurityConfigurerAdapter:** Removed in Spring Security 6.0, use SecurityFilterChain bean
- **Legacy Places API:** Nearby Search endpoint (GET), use New Places API searchNearby (POST)
- **Place IDs as long-term identifiers:** Should refresh if >12 months old
- **Jackson 2.x:** Deprecated in Spring Boot 4.0, migrate to Jackson 3.0

## Open Questions

Things that couldn't be fully resolved:

1. **User ID Extraction from JWT**
   - What we know: Application uses JWT authentication with custom UserDetails
   - What's unclear: Exact implementation of extracting userId from authenticated principal
   - Recommendation: Review existing AuthController and JwtTokenProvider to understand UserDetails structure, likely requires custom method or casting to custom UserDetails class

2. **Batch Size Optimization**
   - What we know: Hibernate batch size should be configured for optimal performance
   - What's unclear: Optimal batch_size value for this application's typical workload (5-30 preferences per user)
   - Recommendation: Start with batch_size=20, monitor performance, adjust based on metrics. Test with both small (5) and large (50) preference batches

3. **Place ID Refresh Strategy**
   - What we know: Place IDs should be refreshed if older than 12 months, but current implementation doesn't persist analysis results
   - What's unclear: Whether Phase 3+ will persist results requiring place ID refresh logic
   - Recommendation: Document in code that place_ids are ephemeral, add TODO for future persistence considerations

4. **Frontend Configuration Format**
   - What we know: Frontend has amenityConfig.ts with icon/color configuration
   - What's unclear: Whether frontend sends full configuration or just UserPreference fields (priority, distance, rating filters)
   - Recommendation: Review frontend implementation from Phase 1 to understand exact shape of configuration data

## Sources

### Primary (HIGH confidence)
- [Spring Boot 4.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes) - Key features and changes
- [Spring Boot 4.0.1 available now](https://spring.io/blog/2025/12/18/spring-boot-4-0-1-available-now/) - Latest patch release
- [Get Started | Maps URLs | Google for Developers](https://developers.google.com/maps/documentation/urls/get-started) - Official Maps URL format
- [Place IDs | Places API | Google for Developers](https://developers.google.com/maps/documentation/places/web-service/place-id) - Place ID usage and limitations
- [Spring Data JPA Batch Inserts | Baeldung](https://www.baeldung.com/spring-data-jpa-batch-inserts) - Batch operation patterns
- [Implement Update-Or-Insert in Spring Data JPA | Baeldung](https://www.baeldung.com/spring-data-jpa-update-or-insert) - Upsert implementation

### Secondary (MEDIUM confidence)
- [REST API Best Practices Every Spring Boot Developer Should Know](https://medium.com/@Nithis_xoxo/rest-api-best-practices-every-spring-boot-developer-should-know-bfca7d053734) - API design patterns (Jan 2026)
- [SpringBoot DTO Validation — Good practices](https://medium.com/paysafe-bulgaria/springboot-dto-validation-good-practices-and-breakdown-fee69277b3b0) - Validation patterns
- [Spring Boot and Validation: A Complete Guide with @Valid and @Validated](https://dev.to/gianfcop98/spring-boot-and-validation-a-complete-guide-with-valid-and-validated-471p) - Validation groups
- [Guide to Testing Spring Boot Applications with MockMvc](https://rieckpil.de/guide-to-testing-spring-boot-applications-with-mockmvc/) - Testing strategies
- [Spring Security With JWT for REST API | Toptal](https://www.toptal.com/spring/spring-security-tutorial) - JWT patterns
- [Hibernate ON CONFLICT DO clause | Vlad Mihalcea](https://vladmihalcea.com/hibernate-on-conflict-do-clause/) - Hibernate 6.5+ upsert support
- [How to handle unique constraint violations | Enterprise Craftsmanship](https://enterprisecraftsmanship.com/posts/handling-unique-constraint-violations/) - Constraint handling strategies

### Tertiary (LOW confidence - verified with multiple sources)
- [Avoid These 7 Spring Boot REST API Mistakes](https://medium.com/javarevisited/avoid-these-7-spring-boot-rest-api-mistakes-3631f2718170) - Common pitfalls
- [9 Spring Boot REST API Mistakes That Even Senior Developers Keep Making](https://medium.com/@maahisoft20/9-spring-boot-rest-api-mistakes-that-even-senior-developers-keep-making-f5b3c0fd41cd) - Anti-patterns

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All dependencies verified in pom.xml, Spring Boot 4.0.1 is GA release
- Architecture: HIGH - Patterns sourced from Baeldung, official Spring docs, and verified against existing codebase
- Pitfalls: HIGH - Common issues documented across multiple authoritative sources
- Google Maps URLs: HIGH - Official Google documentation with clear examples
- Testing: MEDIUM - Spring Framework 7 testing changes are recent, less production usage data

**Research date:** 2026-01-26
**Valid until:** 2026-04-26 (90 days - Spring Boot 4.x is stable, Google Maps API is mature)

**Key findings verified against existing codebase:**
- ✅ UserPreference entity exists with correct structure
- ✅ JWT authentication configured and working
- ✅ PlacesService returns place_id in AmenityResult
- ✅ PostgreSQL configured with JPA
- ✅ Resilience4j circuit breaker configured
- ✅ Spring Boot 4.0.1 in pom.xml
- ⚠️ No existing batch save endpoint (needs implementation)
- ⚠️ No googleMapsUrl field in AmenityResult (needs addition)
