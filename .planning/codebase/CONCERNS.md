# Codebase Concerns

**Analysis Date:** 2026-02-05

## Security Issues

**CRITICAL: Hardcoded Database Credentials in Local Config:**
- Issue: Database credentials are committed to version control in `application-local.yml`
- Files: `Home Radar/src/main/resources/application-local.yml` (lines 9-11)
- Impact: Neon PostgreSQL database is accessible to anyone with repo access; credentials exposed in logs, CI/CD output
- Current mitigation: Only affects local development; prod uses environment variables
- Recommendations:
  1. Remove credentials from `application-local.yml` immediately (use `.env.local` instead)
  2. Add `.env.local` to `.gitignore`
  3. Rotate Neon database password
  4. Force-push to remove from history or use BFG Repo-Cleaner

**CORS Configuration Overly Permissive:**
- Issue: `CORS` allows all origins with wildcard pattern `setAllowedOriginPatterns(List.of("*"))`
- Files: `Home Radar/src/main/java/com/sree/homeradar/config/SecurityConfig.java` (line 180)
- Impact: Any website can make requests to your API; enables CSRF attacks despite stateless design
- Current mitigation: JWTs still required for protected endpoints
- Recommendations:
  1. Replace `"*"` with specific origin whitelist from environment variable
  2. Separate CORS configs for dev vs prod
  3. Example: `config.setAllowedOriginPatterns(allowedOrigins.split(","))`

**Frontend Token Storage Not Secure:**
- Issue: JWT tokens stored in `localStorage` (client-side accessible)
- Files: `Home Radar FE/homeradar-ui/src/lib/api.ts` (lines 29, 76-80)
- Impact: XSS attacks can steal tokens; no CSRF protection on token refresh
- Current mitigation: Only functional for authentication; no sensitive business logic in token claims
- Recommendations:
  1. Store tokens in httpOnly, Secure, SameSite cookies instead of localStorage
  2. Implement token refresh endpoint with secure cookie rotation
  3. Add Content Security Policy headers

**JWT Secret Configuration:**
- Issue: Development JWT secret is weak and visible in `application.yml`
- Files: `Home Radar/src/main/resources/application.yml` (line 48)
- Impact: Default 24-hour expiration acceptable, but weak secret compromises signature verification
- Current mitigation: Prod uses environment variable
- Recommendations:
  1. Require minimum 256-bit secret in prod config validation
  2. Warn in logs if running with default secret
  3. Add secret rotation capability

---

## Technical Debt

**Overly Broad Exception Handling:**
- Issue: Multiple catch-all `catch (Exception e)` blocks hide specific failures
- Files:
  - `Home Radar/src/main/java/com/sree/homeradar/service/PropertyAnalysisService.java` (line 178)
  - `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (line 117)
  - `Home Radar/src/main/java/com/sree/homeradar/security/JwtAuthenticationFilter.java` (line 116)
- Impact: Failures masked; difficult to distinguish API errors from internal bugs; monitoring blind spots
- Fix approach:
  1. Replace with specific exception types (e.g., `JsonProcessingException`, `HttpClientErrorException`)
  2. Log exception type and stack trace, not just message
  3. Return appropriate HTTP status codes

**Bare Null Returns Without Null Safety:**
- Issue: Methods return `null` that callers don't always check
- Files:
  - `Home Radar/src/main/java/com/sree/homeradar/service/GoogleMapsUrlService.java` (line 32)
  - `Home Radar/src/main/java/com/sree/homeradar/model/dto/AmenityResult.java` (line 77)
  - `Home Radar/src/main/java/com/sree/homeradar/security/JwtAuthenticationFilter.java` (line 144)
- Impact: Potential NullPointerExceptions at runtime; API consumers must remember to null-check
- Fix approach:
  1. Use Optional<T> instead of bare null returns
  2. Add `@Nullable` and `@NotNull` annotations
  3. Add null checks in callers or use Optional.ofNullable()

**@SuppressWarnings Usage Without Documentation:**
- Issue: Fallback methods marked with `@SuppressWarnings("unused")` without explanation
- Files:
  - `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (line 249)
  - `Home Radar/src/main/java/com/sree/homeradar/service/RoutesService.java` (line 169)
  - `Home Radar/src/main/java/com/sree/homeradar/service/GeocodingService.java` (line 87)
- Impact: Future developers may delete "unused" code; unclear why methods exist
- Fix approach:
  1. Add JavaDoc explaining these are circuit breaker fallbacks
  2. Reference Resilience4j documentation
  3. Consider custom annotation `@CircuitBreakerFallback` for clarity

**Parallel Processing Without Explicit Error Accumulation:**
- Issue: Virtual threads in `PlacesService.findNearbyPlacesParallel()` silently ignore errors
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (lines 112-122)
- Impact: If 3 of 10 API calls fail, returns partial results without warning; scoring becomes unreliable
- Current behavior: Logs error, returns empty list for that category
- Fix approach:
  1. Return result with error flags: `{success: boolean, places: List<AmenityResult>, error: String}`
  2. Let consumers decide how to handle partial failures
  3. Add metric/monitoring for failure rates by category

**No Input Validation on Coordinates:**
- Issue: `Coordinates` class accepts any latitude/longitude without bounds checking
- Files: `Home Radar/src/main/java/com/sree/homeradar/model/dto/Coordinates.java`
- Impact: Invalid coordinates passed to Google APIs waste quota; Haversine calculation may produce wrong distances
- Example risk: `Coordinates(999.99, -999.99)` accepted without error
- Fix approach:
  1. Add `@Min @Max` JSR-303 annotations
  2. Validate in constructor: `lat ∈ [-90, 90], lon ∈ [-180, 180]`
  3. Add custom validator for coordinate pairs

**Hard-coded Magic Numbers:**
- Issue: Scoring formula and search radius not configurable
- Files:
  - `Home Radar/src/main/java/com/sree/homeradar/service/ScoringService.java` (line 99) - hardcoded rounding to 1 decimal
  - `Home Radar/src/main/java/com/sree/homeradar/controller/PropertyController.java` (line 106) - default maxDistance 5000m
  - `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (line 230) - EARTH_RADIUS_METERS
- Impact: Cannot tune algorithm without code change; no A/B testing capability
- Fix approach:
  1. Move to `application.yml` configuration
  2. Create `ScoringConfig` class with @ConfigurationProperties
  3. Add admin endpoint to adjust at runtime (with caching)

---

## Performance Bottlenecks

**N+1 Query Risk in FilterAmenities:**
- Issue: `filterAmenities()` method streams over preferences multiple times
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PropertyAnalysisService.java` (lines 108-134)
- Cause: Line 112-113 creates HashMap of preferences every time; could be pre-computed
- Improvement path:
  1. Pre-compute preference map before filtering
  2. Cache as instance variable if filtering multiple times
  3. Consider batch filtering instead of per-category

**Travel Time Enrichment Not Cached:**
- Issue: `enrichWithTravelTimes()` makes 2 API calls (walk + drive) for every analysis, even if unchecked
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PropertyAnalysisService.java` (lines 139-180)
- Impact: 2 extra Google Routes API calls = +$0.04 per analysis (at $0.02/call)
- Improvement path:
  1. Add caching layer for origin->destination routes (Redis/Caffeine)
  2. Cache key: `{origin_lat},{origin_lon}:{dest_lat},{dest_lon}:{mode}` with 24h TTL
  3. Pre-calculate for common locations

**Virtual Threads May Over-spawn for Small Category Lists:**
- Issue: `findNearbyPlacesParallel()` creates one virtual thread per category without pooling
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (line 101)
- Current: `newVirtualThreadPerTaskExecutor()` optimal for I/O, but Creates unbounded threads
- Improvement path:
  1. Benchmark: typical request has 5-10 categories (likely OK)
  2. If >100 categories becomes common, switch to `newFixedThreadPool(10)`
  3. Add metric to track thread creation

---

## Scaling Limits

**Google Maps API Rate Limiting Not Account-Level:**
- Issue: Circuit breaker and retry configured per-service instance, not account-wide
- Files: `Home Radar/src/main/resources/application.yml` (lines 54-74)
- Limits: 50 requests per second per instance; unclear if account has higher quota
- Current capacity:
  - 1 analysis = ~10 API calls (Places × categories + Routes × amenities)
  - At 50 req/s = max 5 concurrent analyses
  - No quota sharing across replicas
- Scaling path:
  1. Check Google Cloud Console for account quota limits
  2. Implement distributed rate limiter (Redis-based token bucket)
  3. Add quota monitoring/alerting
  4. Consider API key rotation for burst capacity

**Database Connection Pool Too Small for Production:**
- Issue: Prod config has small pool: `maximum-pool-size: 10, minimum-idle: 5`
- Files: `Home Radar/src/main/resources/application-prod.yml` (lines 12-17)
- At 10 concurrent users = 1 connection per user (tight); connection-timeout 30s may cause cascading failures
- Scaling path:
  1. Monitor actual connection usage in prod
  2. Increase to 20-30 for 100+ concurrent users
  3. Add connection lifecycle metrics: active, idle, wait times
  4. Consider connection pooling proxy (PgBouncer)

**No Pagination for Amenity Results:**
- Issue: `findNearbyPlaces()` returns all results within radius, no limit
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java` (lines 141-186)
- Impact: Popular categories in dense areas may return 1000+ results; API response bloats; scoring becomes slow
- Example: "restaurant" search in Manhattan = likely 5000+ places
- Scaling path:
  1. Add `maxResults` parameter to `PlacesSearchRequest` (API supports `maxResultCount`)
  2. Default to 20, configurable per category
  3. Return only top N by rating when >limit

---

## Fragile Areas

**Geocoding Hard Failure Points:**
- Issue: `analyzeProperty()` throws if address cannot be geocoded; no fallback or suggestion
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/PropertyAnalysisService.java` (line 58)
- Impact: Entire analysis fails for typos, abbreviations, or international addresses
- Safe modification:
  1. Catch `GeocodingException` and return list of suggestions
  2. Let frontend ask user to pick from alternatives
  3. Example: "123 Main" → suggests "123 Main St", "123 Main Ave"
  4. Test coverage: Add test for common misspellings

**Scoring Without Null Checks on Amenity Fields:**
- Issue: `calculateDistanceScore()` assumes distance is always valid; rating/reviews may be null
- Files: `Home Radar/src/main/java/com/sree/homeradar/service/ScoringService.java` (lines 129-149)
- Impact: Missing ratings silently treated as 0.0, penalizing good amenities
- Test coverage: Gap - no test for null ratings
- Safe modification:
  1. Add null checks: `p.getRating() != null && p.getRating() >= pref.getMinRating()`
  2. Add test case: `testFilterPlacesWithNullRating()`
  3. Document: "Places without ratings treated as passing filter"

**Circuit Breaker Configuration Too Aggressive:**
- Issue: 50% failure-rate threshold opens circuit after 5 failures in 10-call window
- Files: `Home Radar/src/main/resources/application.yml` (lines 72-74)
- Impact: Brief Google API blips (1-2 failed calls) may open circuit, blocking all requests for 30s
- Safe modification:
  1. Increase to `failure-rate-threshold: 80` (7+ failures needed)
  2. Increase `sliding-window-size: 20` for better stability
  3. Add monitoring: log when circuit opens (valuable signal)

**Frontend TypeScript Any Types:**
- Issue: Some type definitions use `any` without justification
- Files: Potential issue in React component props, API response handling
- Impact: Unsafe refactoring; missing type errors at compile time
- Test coverage: No type checking in build
- Safe modification:
  1. Search codebase for explicit `any` usage
  2. Replace with specific types or generics
  3. Enable `@typescript-eslint/no-explicit-any` rule

---

## Fragile Dependencies

**Google Maps API Client Library Updates:**
- Risk: `@vis.gl/react-google-maps` (v1.7.1) may have breaking changes
- Impact: Map rendering could break; location picker may stop working
- Current usage: `Home Radar FE/homeradar-ui/src/components/map/`
- Migration plan:
  1. Test all map functionality (location picker, marker placement, search) after updates
  2. Monitor release notes for deprecations
  3. Consider alternative: `react-map-gl` or native Google Maps JS API

**Zustand State Management:**
- Risk: Zustand API (v5.0.10) is young; v6+ may have breaking changes
- Files: `Home Radar FE/homeradar-ui/src/stores/preferencesStore.ts`
- Current usage: Preference persistence, auto-save logic
- Migration plan:
  1. If update required, test: preference loading, auto-save timing, async loading
  2. Consider Jotai or Redux if complexity increases beyond preferences

**Spring Boot 4.0.1 EOL Risk:**
- Risk: Spring Boot 4.0 reaches EOL mid-2025; Spring Boot 5.0 likely incompatible
- Files: `Home Radar/pom.xml` (line 8)
- Impact: Security patches will stop; Spring Cloud version locked to 2025.1.0
- Upgrade path:
  1. Plan Spring Boot 5.0 upgrade for Q4 2025
  2. Test with Java 21+ (Spring 5 requires 21+)
  3. Verify PostgreSQL/Resilience4j/JWT library compatibility

---

## Missing Critical Features

**No Request Logging/Tracing:**
- Problem: Cannot trace user request through analysis pipeline
- Blocks: Debugging slow analyses; understanding API call volumes by endpoint
- Implementation needed: Spring Cloud Sleuth (distributed tracing) + OpenTelemetry exports

**No Rate Limiting Per User:**
- Problem: Single user can spam analyses, consuming API quota and costs
- Blocks: SaaS deployment; cost control
- Implementation needed: Token bucket per user (Redis), check before analysis starts

**No Metrics/Observability:**
- Problem: Cannot monitor:
  - Analysis success rate by API (Places vs Routes vs Geocoding)
  - Average response time by category
  - API quota consumption
  - Error rates by type
- Blocks: Production debugging; capacity planning
- Implementation needed: Micrometer + Prometheus exporter

**No Webhook Notifications:**
- Problem: Users cannot be notified when saved properties change
- Blocks: Alerting features ("Notify me if hospital closes")
- Implementation needed: WebSocket endpoint + background job processor

---

## Test Coverage Gaps

**No API Integration Tests:**
- Untested area: Property analysis flow end-to-end (geocoding → places → scoring → routes)
- Files: No `*IntegrationTest.java` files found
- Risk: Breaking changes undetected; manual testing before deploy
- Priority: High - core business logic
- Approach:
  1. Add `PropertyAnalysisServiceIntegrationTest` with mock Google APIs
  2. Test: valid address → valid scores, missing category → dealbreaker, invalid coords → exception

**No Database Tests:**
- Untested area: JPA entity lifecycle, constraint validation, query performance
- Risk: Silent data corruption; N+1 queries undetected
- Priority: Medium - less critical than API logic
- Approach: Add `@DataJpaTest` for repositories with real schema

**No Frontend Component Tests:**
- Untested area: LocationPicker, PresetBundles, CategoryBrowser interaction
- Risk: UI regressions undetected until user reports
- Priority: Medium - frontend usability critical
- Approach: Add Jest + React Testing Library tests

**No Scoring Algorithm Tests:**
- Untested area: Edge cases in `ScoringService` (null ratings, missing categories, zero weight)
- Risk: Incorrect scores computed; test found in code (`GoogleMapsUrlServiceTest.java`) but incomplete coverage
- Priority: High - direct business impact
- Approach:
  1. Add parametrized tests for all Priority levels
  2. Test: `testScoreCalculation_WithNullRatings()`, `testDealbreakers_MustHaveNotFound()`

**No Security Tests:**
- Untested area: JWT validation, CORS headers, authentication filters
- Risk: Auth bypass undetected
- Priority: Critical
- Approach: Add `@WebMvcTest` with MockMvc for AuthController, JwtAuthenticationFilter

---

*Concerns audit: 2026-02-05*
