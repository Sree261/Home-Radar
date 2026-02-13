# HomeRadar - Development Progress

**Last Updated:** January 2026

---

## Project Overview

HomeRadar is a Spring Boot application that analyzes residential properties based on nearby amenities and calculates scores based on user preferences.

---

## Completed Work

### ✅ Milestone 1: Project Foundation
- Maven project with Spring Boot 4.x
- Dependencies: Spring Web, JPA, Security, OAuth2 Client, Validation, PostgreSQL, Lombok, Resilience4j, JJWT

### ✅ Milestone 2: Core DTOs
Location: `src/main/java/com/sree/homeradar/model/dto/`

| File | Purpose |
|------|---------|
| `Coordinates.java` | Lat/lon holder |
| `AddressRequest.java` | Property analysis input |
| `AmenityResult.java` | Single amenity with distance/score |
| `ScoreBreakdown.java` | Per-category score details |
| `PropertyAnalysisResponse.java` | Main analysis response |
| `PlacesResponse.java` | Map-optimized response |
| `CategoryPlaces.java` | Grouped places by category |
| `LoginRequest.java` | Auth - login input |
| `RegisterRequest.java` | Auth - registration input |
| `AuthResponse.java` | Auth - JWT token response |

### ✅ Milestone 3: JPA Entities
Location: `src/main/java/com/sree/homeradar/model/entity/`

| File | Purpose |
|------|---------|
| `User.java` | User account (supports local + OAuth) |
| `UserPreference.java` | Amenity preferences with weights |
| `AmenityCategory.java` | Amenity definitions with OSM tags |
| `AuthProvider.java` | Enum: LOCAL, GOOGLE, GITHUB |

### ✅ Milestone 4: Repositories
Location: `src/main/java/com/sree/homeradar/repository/`

| File | Purpose |
|------|---------|
| `UserRepository.java` | User CRUD + findByEmail |
| `UserPreferenceRepository.java` | Preference CRUD |
| `AmenityCategoryRepository.java` | Category CRUD |

### ✅ Milestone 5: CRUD Services
Location: `src/main/java/com/sree/homeradar/service/`

| File | Purpose |
|------|---------|
| `UserService.java` | User business logic |
| `UserPreferenceService.java` | Preference business logic |
| `AmenityCategoryService.java` | Category business logic |

### ✅ Milestone 6: CRUD Controllers
Location: `src/main/java/com/sree/homeradar/controller/`

| File | Purpose |
|------|---------|
| `UserController.java` | `/api/users/**` endpoints |
| `UserPreferenceController.java` | `/api/preferences/**` endpoints |
| `AmenityCategoryController.java` | `/api/categories/**` endpoints |

### ✅ Milestone 7: JWT Security
Location: `src/main/java/com/sree/homeradar/security/`

| File | Purpose |
|------|---------|
| `JwtTokenProvider.java` | Generate & validate JWT tokens |
| `JwtAuthenticationFilter.java` | Intercept requests, validate JWT |
| `UserDetailsServiceImpl.java` | Load users for Spring Security |

Location: `src/main/java/com/sree/homeradar/config/`

| File | Purpose |
|------|---------|
| `SecurityConfig.java` | Security rules, public/protected endpoints |
| `JwtConfig.java` | JWT configuration properties |

Location: `src/main/java/com/sree/homeradar/controller/`

| File | Purpose |
|------|---------|
| `AuthController.java` | `/api/auth/**` - login, register, me |

### ✅ Milestone 8: Configuration
Location: `src/main/resources/`

| File | Purpose |
|------|---------|
| `application.yml` | Base config with env variables |
| `application-local.yml` | Local dev profile |
| `application-prod.yml` | Production profile |

### ✅ Milestone 9: Docker Setup
Location: Project root

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build for app |
| `docker-compose.yml` | App + PostgreSQL containers |
| `.env.example` | Environment variable template |
| `.gitignore` | Git ignore rules |

### ✅ Milestone 10: Exception Handling
Location: `src/main/java/com/sree/homeradar/exception/`

| File | Purpose |
|------|---------|
| `GlobalExceptionHandler.java` | Centralized error handling |
| `ResourceNotFoundException.java` | 404 errors |

### ✅ Milestone 11: Documentation
Location: `docs/`

| File | Purpose |
|------|---------|
| `JWT_AUTHENTICATION_GUIDE.md` | Comprehensive JWT learning guide |
| `DOCKER_GUIDE.md` | Docker & Docker Compose guide |
| `HomeRadar.postman_collection.json` | Postman API collection |
| `HomeRadar-Local.postman_environment.json` | Local environment |
| `HomeRadar-Prod.postman_environment.json` | Production environment template |

---

## Current Project Structure

```
Home Radar/
├── docs/
│   ├── JWT_AUTHENTICATION_GUIDE.md
│   ├── DOCKER_GUIDE.md
│   ├── HomeRadar.postman_collection.json
│   ├── HomeRadar-Local.postman_environment.json
│   ├── HomeRadar-Prod.postman_environment.json
│   └── SESSION_PROGRESS.md (this file)
├── src/main/java/com/sree/homeradar/
│   ├── HomeRadarApplication.java
│   ├── config/
│   │   ├── JwtConfig.java
│   │   └── SecurityConfig.java
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── UserController.java
│   │   ├── UserPreferenceController.java
│   │   └── AmenityCategoryController.java
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   └── ResourceNotFoundException.java
│   ├── model/
│   │   ├── dto/
│   │   │   ├── AddressRequest.java
│   │   │   ├── AmenityResult.java
│   │   │   ├── AuthResponse.java
│   │   │   ├── CategoryPlaces.java
│   │   │   ├── Coordinates.java
│   │   │   ├── LoginRequest.java
│   │   │   ├── PlacesResponse.java
│   │   │   ├── PropertyAnalysisResponse.java
│   │   │   ├── RegisterRequest.java
│   │   │   └── ScoreBreakdown.java
│   │   └── entity/
│   │       ├── AmenityCategory.java
│   │       ├── AuthProvider.java
│   │       ├── User.java
│   │       └── UserPreference.java
│   ├── repository/
│   │   ├── AmenityCategoryRepository.java
│   │   ├── UserPreferenceRepository.java
│   │   └── UserRepository.java
│   ├── security/
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtTokenProvider.java
│   │   └── UserDetailsServiceImpl.java
│   └── service/
│       ├── AmenityCategoryService.java
│       ├── UserPreferenceService.java
│       └── UserService.java
├── src/main/resources/
│   ├── application.yml
│   ├── application-local.yml
│   └── application-prod.yml
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── PLAN.md
└── pom.xml
```

---

## Remaining Work

### ✅ Milestone 12: Google Maps API Integration
Location: `src/main/java/com/sree/homeradar/`

| File | Purpose |
|------|---------|
| `config/GoogleMapsConfig.java` | API key and URL configuration |
| `config/AppConfig.java` | RestClient bean with timeouts |
| `model/dto/google/GeocodingResponse.java` | Geocoding API response DTO |
| `model/dto/google/PlacesResponse.java` | Places API response DTO |
| `model/dto/google/DistanceMatrixResponse.java` | Distance Matrix API response DTO |
| `service/GeocodingService.java` | Address to coordinates conversion |
| `service/PlacesService.java` | Find nearby places with Virtual Threads |
| `exception/GeocodingException.java` | Geocoding error handling |

**Key Features:**
- Uses **RestClient** (modern Spring 6.1+ HTTP client) instead of RestTemplate
- **Virtual Threads (Java 21)** for parallel Places API calls
- **Resilience4j** annotations for retry and circuit breaker
- Haversine formula for distance calculations

### 🔲 Milestone 13: Scoring System
- [ ] Create `ScoringStrategy.java` interface (Strategy Pattern)
- [ ] Create `LinearScoringStrategy.java`
- [ ] Create `ExponentialScoringStrategy.java`
- [ ] Create `ScoringService.java`
- [ ] Create `PropertyAnalysisService.java` (orchestrator)

### 🔲 Milestone 14: Property Analysis Endpoints
- [ ] Create `PropertyController.java`
  - `POST /api/analyze` - full property analysis
  - `POST /api/analyze/places` - places for map plotting

### 🔲 Milestone 15: Seed Data
- [ ] Create `data.sql` with default amenity categories
- [ ] Schools, hospitals, gyms, transport, supermarkets, parks, etc.

### 🔲 Milestone 16: Testing
- [ ] Test authentication flow
- [ ] Test CRUD operations
- [ ] Test property analysis
- [ ] Test resilience (API failures)

### 🔲 Milestone 17: OAuth2 (Optional)
- [ ] Google OAuth2 login
- [ ] GitHub OAuth2 login
- [ ] `OAuth2UserService.java`

---

## How to Run

### Prerequisites
- Java 21
- Docker Desktop
- PostgreSQL (via Docker)

### Start Database
```bash
cd "C:\Projects\Property Detective\Home Radar"
docker-compose up db
```

### Run Application
- Open in IntelliJ
- Set environment: `SPRING_PROFILES_ACTIVE=local`
- Run `HomeRadarApplication.java`

### Test with Postman
1. Import `docs/HomeRadar.postman_collection.json`
2. Import `docs/HomeRadar-Local.postman_environment.json`
3. Select "HomeRadar - Local" environment
4. Run "Auth → Register" to create user and get token
5. Test other endpoints

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
SPRING_PROFILES_ACTIVE=local
DB_HOST=localhost
DB_PORT=5432
DB_NAME=homeradar
DB_USERNAME=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-256-bit-secret
GOOGLE_MAPS_API_KEY=your-api-key
```

---

## API Endpoints Summary

### Public (No Auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT |
| GET | `/api/categories` | List all categories |
| GET | `/api/categories/defaults` | List default categories |

### Protected (JWT Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/me` | Current user info |
| GET/POST/PUT/DELETE | `/api/users/**` | User management |
| GET/POST/PUT/DELETE | `/api/preferences/**` | Preferences |
| GET/POST/PUT/DELETE | `/api/categories/**` | Categories (non-public) |

---

## Notes

- Using Spring Boot 4.x with Spring Security (constructor-based DaoAuthenticationProvider)
- JWT tokens expire in 24 hours (configurable)
- Passwords hashed with BCrypt
- Database tables auto-created by Hibernate (`ddl-auto: update`)
