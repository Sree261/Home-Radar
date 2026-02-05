# Technology Stack

**Analysis Date:** 2026-02-05

## Languages

**Primary:**
- Java 21 - Backend API and core business logic
- TypeScript 5 - Next.js frontend with strict type checking
- JavaScript - Build tooling and configuration

**Secondary:**
- SQL - PostgreSQL database queries (via Hibernate/JPA)

## Runtime

**Environment:**
- Java Runtime (Eclipse Temurin 21 JRE for production)
- Node.js (for frontend development, Next.js 16.1.4)

**Package Manager:**
- Maven 3.9 - Java/Backend dependency management
- npm - Node.js/Frontend dependency management
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- Spring Boot 4.0.1 - Backend REST API framework with:
  - spring-boot-starter-data-jpa - ORM and database access
  - spring-boot-starter-security - Authentication and authorization
  - spring-boot-starter-webmvc - REST endpoints and request handling
  - spring-boot-starter-validation - Input validation with Jakarta annotations

- Next.js 16.1.4 - Full-stack React framework with App Router
  - Server-side rendering (SSR)
  - Static site generation support
  - Standalone output mode for Docker deployment

**API/HTTP:**
- Spring RestClient - Modern HTTP client for calling external APIs (Google Maps, Places, Routes)
- Fetch API - Frontend HTTP client for calling Spring Boot backend

**Database/ORM:**
- Hibernate (via Spring Data JPA) - ORM mapping Java objects to PostgreSQL
- PostgreSQL 16-alpine - Production database (Alpine Linux variant for smaller image)

**Testing:**
- Spring Boot Test Starters:
  - spring-boot-starter-data-jpa-test
  - spring-boot-starter-security-test
  - spring-boot-starter-webmvc-test
  - spring-boot-starter-validation-test
  - spring-boot-starter-security-oauth2-client-test

**Build/Dev:**
- Tailwind CSS 4 (@tailwindcss/postcss) - Utility-first CSS framework for frontend
- ESLint 9 - Code linting with eslint-config-next
- PostCSS 4 - CSS processing and Tailwind integration
- TypeScript - Type checking and compilation to JavaScript
- Maven Spring Boot Plugin - Builds executable JAR files

## Key Dependencies

**Authentication & Security:**
- JJWT (jjwt-api 0.12.3) - JWT token generation and validation
  - jjwt-impl - Implementation
  - jjwt-jackson - Jackson JSON integration
- Spring Security - CSRF protection, authentication filters, authorization
- spring-boot-starter-security-oauth2-client - OAuth2 support for provider integration

**Resilience & Reliability:**
- spring-cloud-starter-circuitbreaker-resilience4j (Spring Cloud 2025.1.0) - Circuit breaker pattern:
  - Rate limiting to Google Maps API (50 requests/second)
  - Automatic retries with exponential backoff (3 max attempts)
  - Circuit breaker for API failure tolerance (50% failure threshold)

**JSON Processing:**
- Jackson (via Spring Boot) - JSON serialization/deserialization
- Lombok 1.18.x - Annotation processor for reducing boilerplate code

**Frontend State & Maps:**
- Zustand 5.0.10 - Lightweight React state management store
- @vis.gl/react-google-maps 1.7.1 - React wrapper for Google Maps JavaScript API

**Utilities:**
- jakarta.persistence - JPA annotations and interfaces (Jakarta EE standard)
- org.postgresql:postgresql - JDBC driver for PostgreSQL connections

## Configuration

**Environment Variables:**
- Backend (Spring Boot): Loaded from `.env` or environment
  - `SPRING_PROFILES_ACTIVE` - Active profile (local, prod)
  - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` - PostgreSQL connection
  - `JWT_SECRET` - HMAC-SHA256 key for signing JWT tokens (256+ bits required)
  - `JWT_EXPIRATION` - Token lifetime in milliseconds (default: 86400000 = 24 hours)
  - `JWT_REFRESH_EXPIRATION` - Refresh token lifetime (default: 604800000 = 7 days)
  - `GOOGLE_MAPS_API_KEY` - API key for Google Places/Routes/Geocoding APIs

- Frontend (Next.js): Build-time variables via Docker build args
  - `NEXT_PUBLIC_API_URL` - Backend API base URL (e.g., http://localhost:8080)
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` - Google Maps JS API key (exposed to browser)

**Configuration Files:**
- `application.yml` - Base Spring Boot configuration
- `application-local.yml` - Local development overrides (file-based, not in repo)
- `application-prod.yml` - Production profile configuration
- `.env.example` - Template for environment variables (safe to commit)
- `pom.xml` - Maven dependency and build configuration
- `tsconfig.json` - TypeScript compiler options with path aliases (`@/*` → `./src/*`)
- `next.config.ts` - Next.js configuration (standalone output mode)
- `postcss.config.mjs` - Tailwind CSS and PostCSS pipeline
- `eslint.config.mjs` - ESLint rules and configuration

## Container Configuration

**Docker:**
- Backend: Multi-stage build with Maven 3.9 and Eclipse Temurin 21 JRE
  - Build stage: Maven builds JAR using `mvn clean package -DskipTests`
  - Runtime stage: Alpine-based JRE (smaller images)
  - Non-root user (appuser) for security
  - Health check: HTTP GET to `/actuator/health` every 30 seconds
  - Port: 8080

- Frontend: Docker image from Cloud Build
  - Passes `NEXT_PUBLIC_*` variables as build arguments
  - Deployed to Google Cloud Run with 512Mi memory
  - Supports 0-1 instances (serverless auto-scaling)

**Docker Compose:**
- Service: homeradar-app (Spring Boot)
  - Links to: homeradar-db (PostgreSQL 16-alpine)
  - Network: homeradar-network (bridge)
  - Health check on db service before app starts
  - Volume: postgres_data for persistent database storage

## Platform Requirements

**Development:**
- Java Development Kit (JDK) 21
- Maven 3.9+
- Node.js 18+ (for Next.js development)
- npm or yarn package manager
- PostgreSQL 16 (local or via Docker)

**Production:**
- Docker & Docker Compose for containerized deployment
- Google Cloud Platform (GCP) - Cloud Run for frontend, Cloud Build for CI/CD
- PostgreSQL 16 database instance (managed or self-hosted)
- Google Cloud Container Registry (GCR) for image storage
- Internet connectivity for Google Maps/Places/Routes APIs

**Execution Requirements:**
- Backend: Java 21 runtime (Eclipse Temurin recommended)
- Frontend: Node.js 18+ runtime (or static files + web server)
- Network: Outbound HTTPS to Google APIs (places.googleapis.com, routes.googleapis.com, maps.googleapis.com)

---

*Stack analysis: 2026-02-05*
