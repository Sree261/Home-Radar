# Coding Conventions

**Analysis Date:** 2026-02-05

## Naming Patterns

**Files:**
- TypeScript components: PascalCase with `.tsx` extension - `CategoryBrowser.tsx`, `Navbar.tsx`
- TypeScript utilities/services: camelCase with `.ts` extension - `authStore.ts`, `amenityConfig.ts`, `api.ts`
- Java classes: PascalCase with `.java` extension - `PropertyController.java`, `ScoringService.java`
- Java enums: PascalCase - `Priority.java`, `AuthProvider.java`
- Next.js pages: lowercase directory names matching routes - `src/app/(auth)/login/page.tsx`, `src/app/(dashboard)/analyze/page.tsx`

**Functions:**
- TypeScript/JavaScript: camelCase - `toggleCategory()`, `isAmenitySelected()`, `fetchApi()`
- Java: camelCase - `calculatePropertyScore()`, `generateMapsUrl()`, `getAmenitiesByCategory()`
- React hooks: prefix with `use` - `useAuthStore()`, `useAuthHydration()`

**Variables:**
- Constants: UPPER_SNAKE_CASE - `AMENITY_CATEGORIES`, `CATEGORY_TO_GOOGLE_TYPE`
- Regular variables: camelCase - `expandedCategories`, `selectedAmenities`
- State variables: camelCase - `isAuthenticated`, `isLoading`, `error`
- Private fields (Java): camelCase with optional underscore prefix - `_hasHydrated` (for Zustand hydration flags)

**Types:**
- TypeScript interfaces: PascalCase with leading `I` optional - `CategoryBrowserProps`, `AmenityStyle`, `AuthState`
- TypeScript union types: PascalCase - `Priority = "MUST_HAVE" | "IMPORTANT" | "NICE_TO_HAVE"`
- Java DTOs: PascalCase suffixed with `Request`, `Response`, or `Dto` - `PropertyAnalysisRequest`, `PropertyAnalysisResponse`, `AmenityResult`

## Code Style

**Formatting:**
- TypeScript/React: ESLint 9 + eslint-config-next configured for Next.js standards
- Java: Spring Boot conventions with Lombok annotations for boilerplate reduction
- Tab width: 2 spaces (TypeScript), 4 spaces (Java - Maven default)
- Line length: No strict limit enforced, aim for readability

**Linting:**
- Frontend: ESLint with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` enabled
  - Config location: `/mnt/c/Projects/Property Detective/Home Radar FE/homeradar-ui/eslint.config.mjs`
  - Run: `npm run lint`
- Backend: Maven compiler with Lombok annotation processor
  - No explicit linting configured; follows Spring Boot conventions

## Import Organization

**Order (TypeScript):**
1. External library imports (`react`, `next`, `zustand`, `@vis.gl`)
2. Type imports from `@/types`
3. Local utility imports from `@/lib`
4. Component imports from `@/components`
5. Store/provider imports

**Example:**
```typescript
"use client";

import { useState } from "react";
import { AMENITY_CATEGORIES, getAmenityStyle } from "@/lib/amenityConfig";
import type { CategoryBrowserProps } from "@/components/types";
import { useAuthStore } from "@/stores/authStore";
```

**Path Aliases:**
- TypeScript: `@/*` maps to `./src/*` (configured in `tsconfig.json`)

**Order (Java):**
1. Package declaration
2. Standard library imports
3. Third-party imports (Spring, Lombok, validation, etc.)
4. Project imports (com.sree.homeradar)

## Error Handling

**Patterns (TypeScript):**
- Try-catch with type narrowing: `error instanceof Error ? error.message : "Default message"`
- Promise rejections bubbled up: API calls throw errors for caller to handle
- React state for error messages: Store in component state or Zustand store
- Example in `useAuthStore.ts`:
```typescript
catch (error) {
  set({
    error: error instanceof Error ? error.message : "Login failed",
    isLoading: false,
  });
  throw error;
}
```

**Patterns (Java):**
- Custom exceptions: `ResourceNotFoundException`, `GeocodingException` for domain-specific errors
- Global exception handler: `GlobalExceptionHandler.java` catches all exceptions and returns consistent `ErrorResponse` DTOs
- HTTP status mapping: 404 (Not Found), 503 (Service Unavailable for geocoding), 400 (Bad Request), 409 (Conflict for duplicates), 500 (Internal Server Error)
- Validation: `@Valid` annotation on request bodies with `@NotBlank`, `@Min`, `@Max` constraints
- Example from `GlobalExceptionHandler.java`:
```java
@ExceptionHandler(MethodArgumentNotValidException.class)
public ResponseEntity<ErrorResponse> handleValidationException(
    MethodArgumentNotValidException ex) {
  List<String> details = ex.getBindingResult().getFieldErrors()
    .stream()
    .map(err -> err.getField() + ": " + err.getDefaultMessage())
    .collect(Collectors.toList());
  // Return ErrorResponse with BAD_REQUEST status
}
```

## Logging

**Framework (Java):**
- SLF4J with Logback (Spring Boot default)
- Annotation: `@Slf4j` (from Lombok)

**Patterns (Java):**
- Info level for business events: `log.info("Property analysis request for: {}", request.getAddress())`
- Error level for exceptions: `log.error("Data integrity violation: {}", ex.getMessage())`
- Located in: Controllers and Services (`PropertyController.java`, `PlacesService.java`, `ScoringService.java`)

**Frontend:**
- Console logging used in development (no dedicated logger library)
- No logging configured for production; relies on browser dev tools

## Comments

**When to Comment:**
- Complex business logic: Explain the "why" not the "what"
- Algorithm explanations: Scoring logic, filtering criteria
- API documentation: Endpoint purpose, parameters, return values
- Known limitations: Workarounds, edge cases

**Examples from codebase:**
```typescript
/**
 * Category Browser Component
 *
 * Collapsible accordion displaying all 27 amenities organized by category.
 * Allows users to browse and add amenities by clicking on chips.
 */

/**
 * Base fetch wrapper with auth and error handling
 */
export async function fetchApi<T>(
```

```java
/**
 * Service for calculating property scores based on nearby amenities.
 *
 * SCORING LOGIC:
 * ==============
 * 1. For each amenity preference, find the closest qualifying place
 * 2. Calculate distance score: 100 at 0m, 0 at maxDistance (linear)
 * 3. Aggregate using weighted average based on priority
 */
```

**JSDoc/TSDoc:**
- Functions have JSDoc blocks with parameter and return type documentation
- Example: `@param amenityType - The type of amenity to style`
- Java uses Javadoc with similar structure

## Function Design

**Size:**
- TypeScript: Keep components under 150 lines; extract sub-components for complex UI
- Java: Services typically 50-200 lines per method; use helper methods for clarity
- Examples: `CategoryBrowser.tsx` (142 lines), `ScoringService.calculatePropertyScore()` (60 lines)

**Parameters:**
- TypeScript components use interfaces for props instead of multiple parameters
  - Example: `CategoryBrowserProps` with named fields
- TypeScript functions use object destructuring for options: `async function fetchApi<T>(endpoint, options = {})`
- Java uses `@RequiredArgsConstructor` (Lombok) for dependency injection
  - Example: `PropertyController` constructor receives `PropertyAnalysisService`

**Return Values:**
- TypeScript async functions: Always return Promise-wrapped values
- TypeScript: Use generics for type safety - `Promise<T>`, `Record<string, List>`
- Java: Use proper return types, never `null` unless documented (prefer Optional in Java 8+, but not used here)
- Empty responses handled explicitly: `if (!text) return {} as T;` in `fetchApi`

## Module Design

**Exports:**
- TypeScript: Named exports preferred - `export function CategoryBrowser()`, `export const authApi = {}`
- TypeScript: Default export for page components - `export default DashboardPage`
- Java: Public classes exported directly; package visibility for internal classes
- Barrel files (index.ts): Used to re-export component groups
  - Example: `src/components/analysis/index.ts` re-exports analysis components
  - Example: `src/components/map/index.ts` re-exports map components

**Barrel Files:**
- Located at `index.ts` in feature directories
- Example usage:
```typescript
// src/components/analysis/index.ts
export { CategoryBrowser } from './CategoryBrowser';
export { ResultsPanel } from './ResultsPanel';

// Consumer can import from index:
import { CategoryBrowser, ResultsPanel } from '@/components/analysis';
```

**Module Responsibilities:**
- `src/lib/api.ts`: All API communication wrapped in single fetch client with auth
- `src/lib/amenityConfig.ts`: Centralized styling and configuration for all 27 amenities
- `src/stores/`: Zustand state management (auth, preferences)
- `src/components/`: React UI components organized by feature
- `services/` (Java): Business logic (scoring, geocoding, places lookup)
- `controllers/` (Java): Request routing and response mapping
- `model/` (Java): Entities and DTOs for persistence and API contracts

---

*Convention analysis: 2026-02-05*
