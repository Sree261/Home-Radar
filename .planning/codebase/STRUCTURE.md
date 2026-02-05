# Codebase Structure

**Analysis Date:** 2026-02-05

## Directory Layout

```
Property Detective/
├── Home Radar/                      # Spring Boot backend
│   ├── src/main/java/com/sree/homeradar/
│   │   ├── HomeRadarApplication.java
│   │   ├── controller/              # HTTP endpoints
│   │   ├── service/                 # Business logic
│   │   ├── repository/              # Data access
│   │   ├── model/                   # Entities and DTOs
│   │   │   ├── entity/
│   │   │   ├── dto/
│   │   │   └── converter/
│   │   ├── security/                # JWT, OAuth2
│   │   ├── config/                  # Spring configuration
│   │   └── exception/               # Custom exceptions
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── application-local.yml
│   │   ├── application-prod.yml
│   │   └── db/migration/            # Flyway migrations
│   ├── pom.xml                      # Maven configuration
│   └── Dockerfile
│
├── Home Radar FE/homeradar-ui/      # Next.js frontend
│   ├── src/
│   │   ├── app/                     # Next.js App Router
│   │   │   ├── layout.tsx           # Root layout
│   │   │   ├── page.tsx             # Home page
│   │   │   ├── globals.css          # Global styles
│   │   │   ├── (auth)/              # Auth group layout
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/         # Protected routes group
│   │   │   │   ├── layout.tsx       # Dashboard wrapper
│   │   │   │   ├── page.tsx         # Dashboard home
│   │   │   │   ├── analyze/page.tsx # Main analysis page
│   │   │   │   ├── history/page.tsx # Saved properties
│   │   │   │   └── preferences/page.tsx
│   │   │   └── favicon.ico
│   │   ├── components/              # Reusable components
│   │   │   ├── map/                 # Map components
│   │   │   │   ├── LocationPicker.tsx
│   │   │   │   ├── ResultsMap.tsx
│   │   │   │   └── index.ts
│   │   │   ├── analysis/            # Analysis-specific components
│   │   │   │   ├── LoadingScreen.tsx
│   │   │   │   ├── CategoryBrowser.tsx
│   │   │   │   ├── PresetBundles.tsx
│   │   │   │   ├── ResultsPanel.tsx
│   │   │   │   ├── ResultsSheet.tsx (mobile)
│   │   │   │   ├── ReviewsPresetFilter.tsx
│   │   │   │   └── index.ts
│   │   │   ├── layout/              # Layout components
│   │   │   ├── providers/           # Context/Provider components
│   │   │   │   └── AuthHydrationProvider.tsx
│   │   │   └── ui/                  # Generic UI components
│   │   ├── lib/                     # Utilities
│   │   │   ├── api.ts              # API client wrapper
│   │   │   ├── api/                # API modules
│   │   │   │   └── savedProperties.ts
│   │   │   ├── amenityConfig.ts    # Icon/color mappings
│   │   │   └── presetBundles.ts    # Preset preference bundles
│   │   ├── stores/                 # Zustand state stores
│   │   │   ├── authStore.ts        # Auth state
│   │   │   └── preferencesStore.ts # Preferences with hydration/auto-save
│   │   ├── types/                  # TypeScript definitions
│   │   │   └── index.ts            # All shared types
│   │   ├── hooks/                  # Custom React hooks (if any)
│   │   └── public/                 # Static assets
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   ├── tailwind.config.js
│   ├── eslint.config.mjs
│   └── Dockerfile
│
└── .planning/
    └── codebase/                    # Architecture documentation
        ├── ARCHITECTURE.md
        └── STRUCTURE.md
```

## Directory Purposes

**Home Radar/src/main/java/com/sree/homeradar/controller/**
- Purpose: Spring REST controller endpoints
- Contains: Controllers annotated with `@RestController` and `@RequestMapping`
- Key files:
  - `PropertyController.java`: `/api/property/*` endpoints for analysis
  - `AuthController.java`: `/api/auth/*` endpoints
  - `UserPreferenceController.java`: `/api/preferences/*` endpoints
  - `SavedPropertyController.java`: `/api/saved-properties/*` endpoints
  - `AmenityCategoryController.java`: `/api/categories/*` endpoints
  - `UserController.java`: `/api/user/*` endpoints

**Home Radar/src/main/java/com/sree/homeradar/service/**
- Purpose: Business logic orchestration
- Contains: Services with `@Service` annotation implementing workflows
- Key files: See ARCHITECTURE.md Service Layer section

**Home Radar/src/main/java/com/sree/homeradar/repository/**
- Purpose: JPA repository interfaces for database operations
- Contains: Spring Data JPA repositories extending `JpaRepository<Entity, ID>`
- Key files:
  - `UserRepository.java`
  - `UserPreferenceRepository.java`
  - `SavedPropertyRepository.java`
  - `AmenityCategoryRepository.java`

**Home Radar/src/main/java/com/sree/homeradar/model/entity/**
- Purpose: JPA entity definitions (ORM mapped classes)
- Contains: Classes annotated with `@Entity` and `@Table`
- Key files:
  - `User.java`: User accounts with OAuth2/local auth support
  - `UserPreference.java`: User's amenity preferences (priority, distance, rating filters)
  - `SavedProperty.java`: Historical saved property analyses
  - `AmenityCategory.java`: Amenity type definitions
  - `Priority.java`: Enum (MUST_HAVE, IMPORTANT, NICE_TO_HAVE)
  - `AuthProvider.java`: Enum (LOCAL, GOOGLE, GITHUB)

**Home Radar/src/main/java/com/sree/homeradar/model/dto/**
- Purpose: Data Transfer Objects for API contracts
- Contains: Request/response DTO classes
- Key files:
  - `PropertyAnalysisRequest.java`: API request for property analysis
  - `PropertyAnalysisResponse.java`: API response with scores and results
  - `AmenityResult.java`: Single amenity in analysis results
  - `LoginRequest.java`, `RegisterRequest.java`, `AuthResponse.java`
  - `UserPreference.java`: DTO version of preference entity
  - `SavePropertyRequest.java`, `SavedPropertyResponse.java`
  - `AmenityCategory.java`: DTO for category info
  - `ScoreBreakdown.java`: Single category's score details
  - `google/`: Google API response DTOs (PlacesResponse, PlacesSearchRequest, etc.)

**Home Radar/src/main/java/com/sree/homeradar/security/**
- Purpose: Authentication and authorization
- Contains: JWT utilities, custom authentication filters
- Used for: Protecting endpoints, token generation/validation

**Home Radar/src/main/java/com/sree/homeradar/config/**
- Purpose: Spring bean configuration
- Key files:
  - `SecurityConfig.java`: Spring Security setup, CORS, OAuth2 client config
  - `GoogleMapsConfig.java`: RestClient setup for Google APIs with resilience patterns
  - `JwtConfig.java`: JWT token utilities
  - `AppConfig.java`: General application beans
  - `DataSeeder.java`: Initialize default amenity categories on startup

**Home Radar/src/main/java/com/sree/homeradar/exception/**
- Purpose: Custom exception classes
- Key files:
  - `GeocodingException.java`: Address geocoding failures
  - `ResourceNotFoundException.java`: Entity not found in database

**Home Radar/src/main/resources/**
- Purpose: Configuration and database migrations
- Key files:
  - `application.yml`: Default configuration (common properties)
  - `application-local.yml`: Local development profile
  - `application-prod.yml`: Production profile
  - `db/migration/`: Flyway SQL migration scripts

**Home Radar FE/homeradar-ui/src/app/(auth)/login/**
- Purpose: User login page
- Files: `page.tsx` with email/password form

**Home Radar FE/homeradar-ui/src/app/(auth)/register/**
- Purpose: User registration page
- Files: `page.tsx` with signup form

**Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/**
- Purpose: Main property analysis interface
- Files:
  - `page.tsx`: 700+ line main component with full analysis workflow
  - Integrates LocationPicker, PresetBundles, CategoryBrowser, ResultsMap, ResultsPanel

**Home Radar FE/homeradar-ui/src/app/(dashboard)/history/**
- Purpose: View previously saved/analyzed properties
- Files: `page.tsx` with list of saved analyses

**Home Radar FE/homeradar-ui/src/components/map/**
- Purpose: Map and location selection UI
- Key files:
  - `LocationPicker.tsx`: Google Maps autocomplete + pin selection
  - `ResultsMap.tsx`: Display analysis results on map with markers

**Home Radar FE/homeradar-ui/src/components/analysis/**
- Purpose: Analysis-specific UI components
- Key files:
  - `PresetBundles.tsx`: Quick-select preference bundles
  - `CategoryBrowser.tsx`: Browse and add amenity types
  - `ResultsPanel.tsx`: Desktop results display
  - `ResultsSheet.tsx`: Mobile results sheet
  - `LoadingScreen.tsx`: Analysis progress indicator
  - `ReviewsPresetFilter.tsx`: Min review count selector

**Home Radar FE/homeradar-ui/src/lib/api.ts**
- Purpose: Centralized API client
- Contains: Fetch wrapper with auth token handling
- Exports: authApi, categoriesApi, preferencesApi, analysisApi

**Home Radar FE/homeradar-ui/src/lib/amenityConfig.ts**
- Purpose: Amenity icon and color mappings
- Contains: `getAmenityStyle()` function mapping amenity types to Material Symbols icons and Tailwind colors

**Home Radar FE/homeradar-ui/src/lib/presetBundles.ts**
- Purpose: Pre-configured preference bundles
- Contains: Preset combinations of amenities with priorities (e.g., "Young Professional", "Family")

**Home Radar FE/homeradar-ui/src/stores/authStore.ts**
- Purpose: Zustand store for authentication state
- Contains: User login state, token management, logout handlers

**Home Radar FE/homeradar-ui/src/stores/preferencesStore.ts**
- Purpose: Zustand store for user amenity preferences
- Contains:
  - Preference list state management
  - Auto-save with debouncing (1.5s)
  - Hydration from backend on load
  - Add/update/remove preference functions

**Home Radar FE/homeradar-ui/src/types/index.ts**
- Purpose: Centralized TypeScript type definitions
- Contains: All API request/response types, UI state types, matching backend DTOs

## Key File Locations

**Entry Points:**
- Backend: `Home Radar/src/main/java/com/sree/homeradar/HomeRadarApplication.java`
- Frontend: `Home Radar FE/homeradar-ui/src/app/layout.tsx`

**Configuration:**
- Backend config: `Home Radar/src/main/resources/application*.yml`
- Frontend build config: `Home Radar FE/homeradar-ui/tsconfig.json`, `next.config.ts`, `tailwind.config.js`
- Backend Maven: `Home Radar/pom.xml`
- Frontend npm: `Home Radar FE/homeradar-ui/package.json`

**Core Business Logic:**
- Main analysis orchestration: `Home Radar/src/main/java/com/sree/homeradar/service/PropertyAnalysisService.java`
- Scoring logic: `Home Radar/src/main/java/com/sree/homeradar/service/ScoringService.java`
- External APIs: `Home Radar/src/main/java/com/sree/homeradar/service/PlacesService.java`, `RoutesService.java`, `GeocodingService.java`

**Testing:**
- Backend tests: `Home Radar/src/test/java/`
- Frontend tests: (not present in current structure)

**UI Styling:**
- Global styles: `Home Radar FE/homeradar-ui/src/app/globals.css`
- Tailwind config: `Home Radar FE/homeradar-ui/tailwind.config.js`
- Fonts: Space Grotesk (display), Noto Sans (body) defined in `layout.tsx`

## Naming Conventions

**Files (Backend):**
- Controllers: `{Resource}Controller.java` (e.g., `PropertyController.java`)
- Services: `{Resource}Service.java` (e.g., `ScoringService.java`)
- Repositories: `{Entity}Repository.java` (e.g., `UserRepository.java`)
- Entities: `{Entity}.java` (e.g., `User.java`, `UserPreference.java`)
- DTOs: `{Resource}Request.java`, `{Resource}Response.java` (e.g., `PropertyAnalysisRequest.java`)
- Configs: `{Name}Config.java` (e.g., `GoogleMapsConfig.java`)

**Files (Frontend):**
- Pages: `page.tsx` in route directories
- Components: `{ComponentName}.tsx` (PascalCase)
- Stores: `{feature}Store.ts` (camelCase)
- API files: `{resource}Api.ts` or `{resource}.ts` (camelCase)
- Utilities: `{purpose}.ts` (camelCase)
- Types: `index.ts` in types directory

**Directories (Backend):**
- Plural for collection types: `controllers/`, `services/`, `repositories/`, `models/`
- Feature-based grouping: `model/entity/`, `model/dto/`, `model/converter/`

**Directories (Frontend):**
- Feature-based: `components/map/`, `components/analysis/`, `components/layout/`
- Functional: `lib/`, `stores/`, `hooks/`, `types/`, `public/`

**Classes & Enums:**
- PascalCase for all classes: `PropertyAnalysisService`, `UserPreference`, `Priority`
- Enum values: UPPER_SNAKE_CASE (e.g., `MUST_HAVE`, `IMPORTANT`, `NICE_TO_HAVE`)

**Methods:**
- camelCase for all methods: `analyzeProperty()`, `calculatePropertyScore()`, `findNearbyPlaces()`

**Constants:**
- Backend: UPPER_SNAKE_CASE, typically in static final fields or enums
- Frontend: camelCase for imported modules, UPPER_SNAKE_CASE for local constants

## Where to Add New Code

**New Feature (Backend):**
- Primary code: `Home Radar/src/main/java/com/sree/homeradar/service/{Feature}Service.java`
- API endpoint: `Home Radar/src/main/java/com/sree/homeradar/controller/{Feature}Controller.java`
- DTOs: `Home Radar/src/main/java/com/sree/homeradar/model/dto/{Feature}Request.java`, `{Feature}Response.java`
- Entity (if data): `Home Radar/src/main/java/com/sree/homeradar/model/entity/{Entity}.java`
- Repository (if data): `Home Radar/src/main/java/com/sree/homeradar/repository/{Entity}Repository.java`

**New Component (Frontend):**
- Component file: `Home Radar FE/homeradar-ui/src/components/{feature}/{Component}.tsx`
- Export via barrel: `Home Radar FE/homeradar-ui/src/components/{feature}/index.ts`
- Types: Add to `src/types/index.ts`
- If page: Create route in `src/app/{route}/page.tsx`

**Utilities/Helpers:**
- Backend: `Home Radar/src/main/java/com/sree/homeradar/util/{Utility}.java` (create if needed)
- Frontend: `Home Radar FE/homeradar-ui/src/lib/{utility}.ts`

**API Client Methods:**
- Location: `Home Radar FE/homeradar-ui/src/lib/api.ts`
- Organize by namespace: `export const {feature}Api = { ... }`

**Store State:**
- Location: `Home Radar FE/homeradar-ui/src/stores/{feature}Store.ts`
- Use Zustand pattern with state, actions, derived selectors

**Configuration:**
- Backend: `Home Radar/src/main/resources/application*.yml`
- Frontend: Environment variables (`.env.local`, `process.env.NEXT_PUBLIC_*`)

## Special Directories

**Home Radar/target/**
- Purpose: Maven build output
- Generated: Yes
- Committed: No (in .gitignore)
- Contains: Compiled classes, JAR files, build artifacts

**Home Radar FE/homeradar-ui/.next/**
- Purpose: Next.js build cache and compilation output
- Generated: Yes
- Committed: No (in .gitignore)
- Contains: Compiled pages, static assets, type definitions

**Home Radar FE/homeradar-ui/node_modules/**
- Purpose: NPM dependencies
- Generated: Yes
- Committed: No (in .gitignore)
- Install: Run `npm install` in homeradar-ui directory

**Home Radar/src/main/resources/db/migration/**
- Purpose: Database schema migrations (Flyway)
- Generated: No
- Committed: Yes
- Naming: `V{version}__{description}.sql` (e.g., `V1__initial_schema.sql`)
- When to update: Any database schema changes

**Home Radar/.env files**
- Purpose: Environment configuration (secrets)
- Generated: No
- Committed: No (in .gitignore)
- Copy from: `.env.example`
- Contains: GOOGLE_MAPS_API_KEY, JWT_SECRET, database credentials, etc.

**Home Radar FE/homeradar-ui/.env.local**
- Purpose: Frontend environment variables
- Generated: No
- Committed: No (in .gitignore)
- Example: `NEXT_PUBLIC_API_URL=http://localhost:8080`

---

*Structure analysis: 2026-02-05*
