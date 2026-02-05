# Architecture

**Analysis Date:** 2026-02-05

## Pattern Overview

**Overall:** Distributed microservices architecture with clear separation between frontend and backend services.

**Key Characteristics:**
- Spring Boot REST API backend (Spring 4.0.1) with multi-layered design
- Next.js 16 frontend with client-side state management (Zustand)
- External integrations with Google Maps APIs (Places, Routes, Geocoding)
- JWT-based authentication with OAuth2 support (Google, GitHub)
- PostgreSQL for persistent storage
- Virtual threads (Java 21) for parallel processing of external API calls

## Layers

**API/Controller Layer:**
- Purpose: HTTP endpoint handlers, request/response mapping, input validation
- Location: `Home Radar/src/main/java/com/sree/homeradar/controller/`
- Contains: Controllers for property analysis, authentication, user preferences, amenities
- Key files:
  - `PropertyController.java`: Main analysis endpoints
  - `AuthController.java`: Login/registration
  - `UserPreferenceController.java`: User preference management
  - `AmenityCategoryController.java`: Amenity definitions
  - `SavedPropertyController.java`: Save/retrieve analyzed properties
- Depends on: Service layer
- Used by: Next.js frontend via REST calls

**Service Layer (Business Logic):**
- Purpose: Orchestrate workflows, implement business rules, coordinate external APIs
- Location: `Home Radar/src/main/java/com/sree/homeradar/service/`
- Contains: Core business logic services
- Key services:
  - `PropertyAnalysisService.java`: Orchestrates complete property analysis flow (geocoding → places → filtering → scoring)
  - `ScoringService.java`: Calculates property scores based on amenities with weighted priority system
  - `PlacesService.java`: Finds nearby amenities using Google Places API with virtual thread parallelization
  - `GeocodingService.java`: Converts addresses to coordinates via Google Geocoding API
  - `RoutesService.java`: Calculates travel times using Google Routes API
  - `GoogleMapsUrlService.java`: Generates shareable Google Maps URLs for found amenities
  - `UserService.java`: User management and authentication
  - `SavedPropertyService.java`: Property save/retrieval logic
  - `AmenityCategoryService.java`: Amenity type management
- Depends on: Data access layer, external APIs, configuration
- Used by: Controller layer

**Data Access Layer:**
- Purpose: Database operations, entity persistence
- Location: `Home Radar/src/main/java/com/sree/homeradar/repository/`
- Contains: Spring Data JPA repositories
- Key repositories:
  - `UserRepository.java`: User CRUD
  - `UserPreferenceRepository.java`: User preference queries
  - `SavedPropertyRepository.java`: Saved analysis storage
  - `AmenityCategoryRepository.java`: Amenity category lookup
- Depends on: Database (PostgreSQL)
- Used by: Service layer

**Entity/Model Layer:**
- Purpose: JPA entity definitions and data transfer objects
- Location: `Home Radar/src/main/java/com/sree/homeradar/model/`
- Contains:
  - `entity/`: User, UserPreference, SavedProperty, AmenityCategory, AuthProvider, Priority
  - `dto/`: Request/response DTOs for API contracts
  - `converter/`: Entity ↔ DTO conversion utilities
- Used by: Repository layer (entities), Controller layer (DTOs)

**Security Layer:**
- Purpose: JWT authentication, OAuth2 integration, access control
- Location: `Home Radar/src/main/java/com/sree/homeradar/security/`
- Contains: JWT utilities, custom authentication providers
- Depends on: Spring Security, Spring OAuth2 Client
- Used by: Controller layer for endpoint protection

**Configuration Layer:**
- Purpose: Application configuration, bean initialization, external service setup
- Location: `Home Radar/src/main/java/com/sree/homeradar/config/`
- Key files:
  - `SecurityConfig.java`: Spring Security setup, OAuth2 configuration
  - `JwtConfig.java`: JWT token generation/validation
  - `GoogleMapsConfig.java`: RestClient for Google Maps APIs with resilience patterns
  - `AppConfig.java`: General application beans
  - `DataSeeder.java`: Initialize default amenity categories

**Frontend Application Layer (Next.js):**
- Purpose: User interface for property analysis
- Location: `Home Radar FE/homeradar-ui/src/`
- Structure:
  - `app/`: Next.js App Router pages
    - `(auth)/`: Login/register routes
    - `(dashboard)/`: Protected routes (analyze, history, preferences)
  - `components/`: Reusable UI components
  - `lib/`: Utilities and API client
  - `stores/`: Zustand state management
  - `types/`: TypeScript interfaces

## Data Flow

**Property Analysis Flow:**

1. User provides address and selects amenity preferences (frontend)
2. Frontend sends PropertyAnalysisRequest to `/api/property/analyze`
3. PropertyController receives request, converts preferences
4. PropertyAnalysisService orchestrates analysis:
   - GeocodingService: address → coordinates
   - PlacesService: parallel searches for nearby places per amenity type (via virtual threads)
   - Filtering: places by distance, rating, review count per user preferences
   - GoogleMapsUrlService: enriches results with shareable links
   - ScoringService: calculates weighted score (linear distance scoring, priority-weighted aggregation)
   - RoutesService (optional): walking/driving times for closest amenities
5. PropertyAnalysisResponse returned with scores, amenities, breakdowns
6. Frontend displays results on map with category breakdown

**User Preference Persistence Flow:**

1. Frontend loads user preferences from store (hydrated from localStorage/backend)
2. User modifies preferences (add, remove, edit)
3. Zustand store triggers auto-save (debounced 1.5s)
4. PUT/POST to `/api/preferences/batch` saves to backend
5. Backend stores in UserPreference table
6. On next login, preferences hydrated from backend

**State Management:**

Frontend:
- Zustand stores: `authStore.ts`, `preferencesStore.ts`
- Local component state for UI (map selection, results visibility, etc.)

Backend:
- Database state: users, preferences, saved properties, categories
- No server-side session state (stateless JWT)

## Key Abstractions

**PropertyAnalysisResult:**
- Purpose: Encapsulates complete analysis output
- File: `PropertyAnalysisService.java` (inner class)
- Pattern: Builder pattern with immutable data structure
- Contains: address, coordinates, score, amenities by category

**PropertyScore:**
- Purpose: Score calculation result with breakdown
- File: `ScoringService.java`
- Pattern: Builder with category-level breakdown
- Scoring: Linear distance (0-100), weighted by priority (MUST_HAVE=2.0, IMPORTANT=1.0, NICE_TO_HAVE=0.5)
- Dealbreakers: MUST_HAVE amenities with score 0

**CategoryScore:**
- Purpose: Score for single amenity category
- File: `ScoringService.java`
- Contains: score, weight, closest place, whether found, dealbreaker message

**AmenityResult:**
- Purpose: Single found place/amenity
- File: `AmenityResult.java` (DTO)
- Contains: location, distance, rating, travel times, Google Maps URL, scoring info

**PreferenceCardData:**
- Purpose: Frontend representation of user preference
- File: `types/index.ts`
- Pattern: UI-specific extension of UserPreference with icon, display name, color

## Entry Points

**Backend Entry Point:**
- Location: `Home Radar/src/main/java/com/sree/homeradar/HomeRadarApplication.java`
- Triggers: Spring Boot application startup
- Responsibilities: Initialize Spring context, run database migrations, start Tomcat on port 8080

**Main API Endpoints:**
- `POST /api/property/analyze`: Full property analysis with scoring
- `POST /api/property/places`: Quick amenity lookup (no scoring)
- `POST /api/auth/login`: User authentication
- `POST /api/auth/register`: User registration
- `GET /api/preferences/me`: Load user preferences
- `POST /api/preferences/batch`: Save multiple preferences
- `GET /api/categories`: List amenity categories
- `POST /api/saved-properties`: Save analyzed property
- `GET /api/saved-properties`: List user's saved properties

**Frontend Entry Point:**
- Location: `Home Radar FE/homeradar-ui/src/app/layout.tsx`
- Triggers: Page load in browser
- Responsibilities: Initialize theme, set up auth provider, load fonts

**Main Frontend Pages:**
- `/`: Home/landing page
- `/(auth)/login`: User login
- `/(auth)/register`: User registration
- `/(dashboard)/analyze`: Main property analysis interface
- `/(dashboard)/history`: View saved properties
- `/(dashboard)/preferences`: Manage amenity preferences

## Error Handling

**Strategy:** Layered error handling with resilience patterns for external APIs

**Patterns:**
- Controller level: `@ExceptionHandler` for exception translation to HTTP status codes
- Service level: Try-catch with logging, graceful degradation (e.g., skip travel times if Routes API fails)
- Resilience4j integration:
  - Circuit breaker: Fail fast if Google Maps APIs consistently fail (50% failure threshold over 10 requests)
  - Retry: 3 attempts with exponential backoff (1s, 2s, 4s)
  - Rate limiter: 50 requests per second per API endpoint
- Custom exceptions:
  - `GeocodingException.java`: When address cannot be geocoded
  - `ResourceNotFoundException.java`: When resource not found in database
- Frontend: Error states displayed in toast notifications with retry options

## Cross-Cutting Concerns

**Logging:**
- Backend: SLF4j (Logback) configured in application.yml, used throughout with `@Slf4j` annotation
- Frontend: console logs in development

**Validation:**
- Backend: Jakarta Bean Validation annotations on DTOs and entities
- Frontend: Client-side validation in Zustand stores and component input handlers

**Authentication:**
- Backend: JWT tokens stored in HTTP-only cookies (or localStorage in frontend)
- OAuth2 support for Google and GitHub login via Spring OAuth2 Client
- All protected endpoints require valid JWT in Authorization header
- Frontend: AuthHydrationProvider restores auth state on app startup

**CORS:**
- Configured in SecurityConfig.java to allow frontend requests

**Database Transactions:**
- Spring @Transactional on service methods
- Cascade operations for user deletion (orphan removal of preferences)

---

*Architecture analysis: 2026-02-05*
