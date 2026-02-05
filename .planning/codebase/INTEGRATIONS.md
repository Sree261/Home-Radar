# External Integrations

**Analysis Date:** 2026-02-05

## APIs & External Services

**Google Maps Platform:**
- **Google Geocoding API** - Convert addresses to coordinates
  - SDK/Client: Spring RestClient (custom wrapper at `src/main/java/com/sree/homeradar/service/GeocodingService.java`)
  - Auth: `GOOGLE_MAPS_API_KEY` (query parameter)
  - Endpoint: `https://maps.googleapis.com/maps/api/geocode/json`
  - Usage: Convert user-entered addresses to lat/lng before searching for nearby places

- **Google Places API (New)** - Find nearby amenities (schools, hospitals, restaurants, etc.)
  - SDK/Client: Spring RestClient via `src/main/java/com/sree/homeradar/service/PlacesService.java`
  - Auth: `X-Goog-Api-Key` header (preferred over query param)
  - Endpoint: `https://places.googleapis.com/v1/places:searchNearby`
  - Details Endpoint: `https://places.googleapis.com/v1/places/{placeId}`
  - Text Search: `https://places.googleapis.com/v1/places:searchText`
  - Request Method: POST with JSON body
  - Field Mask: `X-Goog-FieldMask` header controls response fields and billing:
    - Returns: `places.id`, `places.displayName`, `places.location`, `places.rating`, `places.userRatingCount`, `places.types`, `places.formattedAddress`, `places.businessStatus`
  - Usage: Parallel API calls (Virtual Threads) to find schools, hospitals, parks, transit, etc. within search radius
  - Categories Mapped: school, hospital, pharmacy, supermarket, grocery, restaurant, cafe, gym, park, bank, atm, bus_station, train_station, subway_station, transit_station, gas_station, police, fire_station, post_office, library, shopping_mall, movie_theater, doctor, dentist, primary_school, secondary_school, university

- **Google Routes API** - Calculate distances and travel times (replaces Distance Matrix API)
  - SDK/Client: Spring RestClient via `src/main/java/com/sree/homeradar/service/RoutesService.java`
  - Auth: `X-Goog-Api-Key` header
  - Endpoint: `https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix`
  - Request Method: POST with JSON body
  - Field Mask: `X-Goog-FieldMask` header
  - Returns: `originIndex`, `destinationIndex`, `duration`, `distanceMeters`, `status`, `condition`
  - Travel Modes: DRIVE, WALK, BICYCLE, TWO_WHEELER, TRANSIT
  - Response Format: JSON array (newline-delimited in some configurations)
  - Usage: Calculate travel times/distances from property to nearby amenities

**Frontend Map Integration:**
- **Google Maps JavaScript API** - Interactive map display
  - SDK/Client: @vis.gl/react-google-maps 1.7.1 (React wrapper)
  - Auth: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (build-time, exposed to browser)
  - Usage: Interactive map with markers, info windows, location picker
  - Files: `src/components/map/ResultsMap.tsx`, `src/components/map/LocationPicker.tsx`

## Data Storage

**Databases:**
- **PostgreSQL 16** (production) / PostgreSQL 16-alpine (Docker)
  - Connection: `jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}`
  - Client: Hibernate (via Spring Data JPA)
  - ORM Framework: Hibernate 6.x (via Spring Boot 4.0.1)
  - Dialect: PostgreSQL dialect for SQL generation
  - DDL Mode: `update` (auto-creates/modifies schema on startup)

**File Storage:**
- Local filesystem only - No external file storage (S3, GCS, etc.) currently used

**Caching:**
- None configured - All queries hit the database directly
- Spring Cache abstraction available but not implemented

## Authentication & Identity

**Auth Provider:**
- Custom JWT-based authentication (no external auth service)
  - Implementation: `src/main/java/com/sree/homeradar/security/JwtTokenProvider.java`
  - Token Type: JWT (JSON Web Token)
  - Algorithm: HMAC-SHA256
  - Secret: `JWT_SECRET` environment variable (256+ bits required)
  - Token Lifetime: `JWT_EXPIRATION` (default: 24 hours)
  - Refresh Token: `JWT_REFRESH_EXPIRATION` (default: 7 days)
  - Storage (Client): Browser localStorage
  - Token Format: Bearer token in `Authorization: Bearer <token>` header

**Dual Auth Support:**
- Local Authentication: Email + BCrypt-hashed password
  - Implementation: `src/main/java/com/sree/homeradar/security/UserDetailsServiceImpl.java`
  - Entity: `src/main/java/com/sree/homeradar/model/entity/User.java`
  - Password Hashing: Spring Security BCrypt

- OAuth2 Support: Google & GitHub (infrastructure in place)
  - Dependency: spring-boot-starter-security-oauth2-client
  - Fields: User.oauthId, User.authProvider (enum: GOOGLE, GITHUB, LOCAL)
  - Status: Configured but integration details not fully implemented in visible endpoints

**Security Filter Chain:**
- JwtAuthenticationFilter: Intercepts requests, extracts token, validates signature/expiration
- CORS: Not explicitly configured (may use defaults)
- CSRF: Spring Security default protection

## Monitoring & Observability

**Error Tracking:**
- None - No external error tracking service (Sentry, DataDog, etc.) configured
- Application logs written to standard output (containerized)

**Logs:**
- SLF4J with Logback (Spring Boot default)
- Log Level: INFO for application, DEBUG available
- Logging in:
  - `GeocodingService` - Address geocoding attempts and failures
  - `PlacesService` - Nearby places search results
  - `RoutesService` - Route calculation results
  - `JwtTokenProvider` - Token generation/validation events
  - All Services - Circuit breaker and retry events via @Retry/@CircuitBreaker annotations

**Health Checks:**
- Spring Boot Actuator available (endpoint: `/actuator/health`)
- Used in Docker health checks for container orchestration

## CI/CD & Deployment

**Hosting:**
- Frontend: Google Cloud Run (serverless, auto-scaling 0-1 instances)
- Backend: Docker container (deployable to Cloud Run, GKE, or traditional VM)
- Database: PostgreSQL (managed via docker-compose or external service)

**CI Pipeline:**
- Google Cloud Build (cloudbuild.yaml for frontend)
  - Trigger: Git push to repository
  - Steps:
    1. Build Docker image with NEXT_PUBLIC_* build arguments
    2. Push to Google Container Registry (gcr.io/$PROJECT_ID/homeradar-ui)
    3. Deploy to Cloud Run with:
       - 512Mi memory limit
       - Auto-scaling: 0-1 instances
       - Unauthenticated access allowed
       - Region: us-central1 (configurable via substitution)
  - No backend CI explicitly configured (assumed manual or existing)

**Docker Registry:**
- Google Container Registry (GCR): `gcr.io/$PROJECT_ID/homeradar-ui:$BUILD_ID`

## Environment Configuration

**Required Environment Variables:**

Backend (Java/Spring Boot):
```
SPRING_PROFILES_ACTIVE=local|prod
DB_HOST=localhost
DB_PORT=5432
DB_NAME=homeradar
DB_USERNAME=postgres
DB_PASSWORD=<secure-password>
JWT_SECRET=<256-bit-hex-string>
JWT_EXPIRATION=86400000
JWT_REFRESH_EXPIRATION=604800000
GOOGLE_MAPS_API_KEY=<your-google-api-key>
```

Frontend (Next.js):
```
NEXT_PUBLIC_API_URL=http://localhost:8080  (or production API URL)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<your-google-maps-js-api-key>
```

**Secrets Location:**
- Backend: Environment variables (via `.env` file or container/platform env vars)
  - Example file: `.env.example` in repository (safe, no secrets)
  - Actual `.env` not committed (in .gitignore)
  - Docker Compose: Passes via `environment:` section in docker-compose.yml
  - GCP Cloud Run: Via secrets manager or build args

- Frontend: Build-time only (compile into Docker image)
  - Cloud Build substitutions: `${_NEXT_PUBLIC_API_URL}`, `${_NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`

**Configuration Files (Committed):**
- `application.yml` - Base config with parameterized values
- `application-local.yml` - Local development (file-based)
- `application-prod.yml` - Production defaults (file-based)
- `.env.example` - Template for required variables

## Resilience & Rate Limiting

**Circuit Breaker Pattern (Resilience4j):**

Implementation file: `src/main/resources/application.yml`

Configuration:
```yaml
resilience4j:
  ratelimiter:
    instances:
      google-maps:
        limit-for-period: 50
        limit-refresh-period: 1s
        timeout-duration: 5s

  retry:
    instances:
      google-maps:
        max-attempts: 3
        wait-duration: 1s
        enable-exponential-backoff: true
        exponential-backoff-multiplier: 2

  circuitbreaker:
    instances:
      google-maps:
        failure-rate-threshold: 50
        wait-duration-in-open-state: 30s
        sliding-window-size: 10
```

**Applied to Services:**
- `GeocodingService.geocode()` - @Retry + @CircuitBreaker
- `PlacesService.findNearbyPlaces()` - @Retry + @CircuitBreaker
- `RoutesService.calculateDistances()` - @Retry + @CircuitBreaker

**Behavior:**
- Rate Limiting: Max 50 requests/second to Google APIs
- Retries: Up to 3 attempts with exponential backoff (1s, 2s, 4s)
- Circuit Breaker: Opens after 50% failure rate, reopens after 30s
- Fallback Methods: Return empty collections when circuit is open

## Webhooks & Callbacks

**Incoming:**
- None configured - Application does not expose webhook endpoints

**Outgoing:**
- None configured - Application does not call external webhooks

---

*Integration audit: 2026-02-05*
