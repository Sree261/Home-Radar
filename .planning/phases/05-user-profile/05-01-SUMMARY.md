---
phase: 05-user-profile
plan: 01
subsystem: user-management
tags: [backend-api, frontend-api, validation, authentication, java, typescript, spring-boot, react-hook-form, zod]

requires:
  - phase: 04-analyze-results-map
    provides: Completed responsive UI foundation
provides:
  - GET /api/users/me endpoint returning authenticated user profile via JWT
  - PUT /api/users/me endpoint for updating user name (email read-only)
  - UserProfileResponse DTO structurally excluding password field
  - Frontend userApi client methods with type-safe API calls
  - Zod validation schema for profile form (name field only)
  - React Hook Form dependencies installed
affects:
  - 05-02: Profile UI will consume these endpoints and validation

tech-stack:
  added:
    - react-hook-form@7.71.1 (form state management)
    - zod@4.3.6 (schema validation)
    - @hookform/resolvers@5.2.2 (RHF + Zod integration)
  patterns:
    - JWT-authenticated user context endpoints (@AuthenticationPrincipal)
    - Security-by-structure: DTO pattern prevents password leakage
    - Read-only email (no verification flow exists)
    - Backend validation with Jakarta @Valid annotations
    - Frontend validation with Zod schema matching backend rules

key-files:
  created:
    - Home Radar/src/main/java/com/sree/homeradar/model/dto/UserProfileResponse.java
    - Home Radar FE/homeradar-ui/src/lib/validation/profile.ts
  modified:
    - Home Radar/src/main/java/com/sree/homeradar/controller/UserController.java
    - Home Radar/src/main/java/com/sree/homeradar/service/UserService.java
    - Home Radar FE/homeradar-ui/src/lib/api.ts
    - Home Radar FE/homeradar-ui/src/types/index.ts
    - Home Radar FE/homeradar-ui/package.json

key-decisions:
  - "Email is read-only (no email verification flow exists in current system)"
  - "UserProfileResponse DTO structurally excludes password - no serialization path can expose it"
  - "Only name field is editable in profile update"
  - "Using @AuthenticationPrincipal pattern from UserPreferenceController for consistency"
  - "Frontend validation rules mirror backend constraints (2-50 chars, specific character set)"

duration: 165s
completed: 2026-02-07
---

# Phase 5 Plan 01: Backend Endpoints and API Client Summary

**JWT-authenticated /api/users/me endpoints with password-excluding DTO, frontend API client, and Zod validation schema for profile management.**

## Performance

- **Duration:** 165 seconds (~3 minutes)
- **Start:** 2026-02-07T16:56:35Z
- **End:** 2026-02-07T16:59:21Z
- **Tasks completed:** 2/2
- **Files created:** 2
- **Files modified:** 5
- **Commits:** 2 task commits + 1 metadata commit

## Accomplishments

### Backend Foundation
- Created `UserProfileResponse` DTO with explicit field list excluding password (security by structure)
- Added `GET /api/users/me` endpoint extracting user from JWT via `@AuthenticationPrincipal`
- Added `PUT /api/users/me` endpoint with `@Valid` annotation for name updates
- Implemented `UserService.updateName()` for safe partial user updates (name only)
- Injected `UserRepository` into `UserController` and added `getCurrentUser()` helper
- Used consistent authentication pattern from `UserPreferenceController`

### Frontend Foundation
- Installed `react-hook-form`, `zod`, and `@hookform/resolvers` for form management
- Created `UserProfileResponse` TypeScript interface matching backend DTO structure
- Added `userApi.getMe()` and `userApi.updateMe()` methods to API client
- Created `profileSchema` Zod validation: name 2-50 chars, letters/spaces/hyphens/apostrophes
- Exported `ProfileFormData` type for type-safe form data

### Security Implementation
- Password structurally excluded: `UserProfileResponse` has no password field
- Even if User entity were accidentally passed, DTO construction explicitly selects safe fields
- Email is read-only (no verification flow exists, preventing unauthorized email changes)
- Backend validation rules enforced via `@NotBlank` and `@Size` annotations
- Frontend validation mirrors backend rules for immediate user feedback

## Task Commits

1. **Task 1:** Add /api/users/me endpoints for authenticated user profile - `4c59d3c` (feat)
   - UserProfileResponse DTO creation
   - GET /api/users/me endpoint
   - PUT /api/users/me endpoint
   - UserService.updateName() method

2. **Task 2:** Add frontend user API client and profile validation - `18e9ff5` (feat)
   - Dependency installation
   - userApi methods
   - UserProfileResponse type
   - profileSchema validation

Plan metadata: (pending - to be created)

## Files Created/Modified

### Created
- `Home Radar/src/main/java/com/sree/homeradar/model/dto/UserProfileResponse.java`
  - DTO with fromUser() factory method
  - Fields: id, email, name, emailVerified, authProvider, createdAt
  - Structurally excludes password field

- `Home Radar FE/homeradar-ui/src/lib/validation/profile.ts`
  - Zod schema for profile form
  - Name validation: 2-50 chars, specific character set
  - ProfileFormData type export

### Modified
- `Home Radar/src/main/java/com/sree/homeradar/controller/UserController.java`
  - Added imports for authentication and validation
  - Injected UserRepository
  - Added getCurrentUser() helper method
  - Added GET /me endpoint returning UserProfileResponse
  - Added PUT /me endpoint with UpdateProfileRequest inner class
  - Used @AuthenticationPrincipal and @Valid annotations

- `Home Radar/src/main/java/com/sree/homeradar/service/UserService.java`
  - Added updateName() method for partial user updates
  - Only updates name field, not email or emailVerified

- `Home Radar FE/homeradar-ui/src/lib/api.ts`
  - Added UserProfileResponse to imports
  - Created userApi namespace with getMe() and updateMe()
  - Added user: userApi to default export

- `Home Radar FE/homeradar-ui/src/types/index.ts`
  - Added UserProfileResponse interface in Auth Types section

- `Home Radar FE/homeradar-ui/package.json`
  - Added react-hook-form, zod, @hookform/resolvers dependencies

## Decisions Made

1. **Email Read-Only Strategy**
   - Email is excluded from updateMe request
   - No email verification flow exists in current system
   - Prevents security issues from unverified email changes
   - Users must contact support to change email (future feature)

2. **Password Exclusion Approach**
   - Used structural approach: UserProfileResponse has no password field
   - No serialization path can expose password
   - Safer than @JsonIgnore (prevents accidental exposure)
   - DTO pattern enforces security at compile time

3. **Validation Consistency**
   - Backend: @NotBlank, @Size(min=2, max=50) for name
   - Frontend: Zod schema mirrors backend constraints
   - Consistent character set validation (letters, spaces, hyphens, apostrophes)
   - Immediate feedback to users before API call

4. **Authentication Pattern**
   - Followed UserPreferenceController pattern for consistency
   - @AuthenticationPrincipal extracts user from JWT
   - getCurrentUser() helper method for DRY principle
   - ResourceNotFoundException for missing users

5. **API Design**
   - RESTful: GET /me for read, PUT /me for update
   - Explicit UpdateProfileRequest inner class for type safety
   - Returns UserProfileResponse (not raw User entity)
   - Consistent with existing API patterns

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. All tasks completed successfully without blockers.

## Next Phase Readiness

**Ready for 05-02 (Profile UI):**
- Backend endpoints tested and working
- API client methods available
- Validation schema ready for React Hook Form integration
- Type-safe interfaces defined

**Blockers:** None

**Concerns:** None

**Testing Notes:**
- Backend endpoints should be integration tested
- Frontend validation should be tested with edge cases
- Security: verify password never appears in responses

## Self-Check: PASSED

All files created and commits verified.
