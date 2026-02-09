---
phase: 07-google-oauth
plan: 01
subsystem: backend-auth
tags: [google-oauth, authentication, jwt, identity-verification]
completed: 2026-02-09T11:34:37Z
duration: 3m 20s

dependency-graph:
  requires:
    - existing JWT auth infrastructure (JwtTokenProvider, UserRepository)
    - User entity with authProvider and oauthId fields
    - AuthProvider enum with GOOGLE value
  provides:
    - POST /api/auth/google endpoint for Google Sign-In
    - Google ID token verification service
    - OAuth user creation and linking
  affects:
    - AuthController (new endpoint)
    - User authentication flows (now supports Google + LOCAL)

tech-stack:
  added:
    - google-api-client:2.7.2 (ID token verification)
  patterns:
    - OAuth 2.0 ID token verification
    - Dual authentication provider support (LOCAL + GOOGLE)
    - Create-or-link account pattern for OAuth

key-files:
  created:
    - Home Radar/src/main/java/com/sree/homeradar/service/GoogleTokenVerifier.java
    - Home Radar/src/main/java/com/sree/homeradar/model/dto/GoogleAuthRequest.java
  modified:
    - Home Radar/pom.xml (added google-api-client dependency)
    - Home Radar/src/main/resources/application.yml (google.oauth.client-id config)
    - Home Radar/.env.example (GOOGLE_OAUTH_CLIENT_ID variable)
    - Home Radar/src/main/java/com/sree/homeradar/controller/AuthController.java (googleLogin endpoint)

decisions:
  - why: "Use client-side Google Identity Services + backend token verification instead of Spring OAuth2 redirect flow"
    rationale: "SPA architecture requires JWT exchange, not server-side redirects. Google Identity Services provides better UX for SPAs."
  - why: "Prevent email collision between LOCAL and GOOGLE providers with 409 conflict error"
    rationale: "No silent account merging - user must explicitly decide how to handle existing accounts"
  - why: "Store Google's sub (subject) as oauthId, not email"
    rationale: "Google user ID is immutable, email can change. Prevents account confusion if user changes email."

metrics:
  tasks_completed: 2
  files_created: 2
  files_modified: 4
  commits: 2
---

# Phase 07 Plan 01: Google OAuth Backend Integration Summary

Backend endpoint that accepts Google ID tokens, verifies them with Google, and returns HomeRadar JWTs - enabling Google Sign-In without changing existing JWT auth flow.

## What Was Built

### 1. Google Token Verification Infrastructure (Task 1)
- **GoogleTokenVerifier service**: Verifies Google ID tokens using google-api-client library
  - Validates token signature (issued by Google)
  - Validates audience (token issued for our client ID)
  - Checks expiration
  - Extracts user payload (sub, email, name, email_verified, picture)
- **GoogleAuthRequest DTO**: Request wrapper with `idToken` field
- **Configuration**: Added `google.oauth.client-id` to application.yml and GOOGLE_OAUTH_CLIENT_ID to .env.example
- **Dependency**: Added google-api-client:2.7.2 to pom.xml

### 2. POST /api/auth/google Endpoint (Task 2)
- **Verification**: Calls GoogleTokenVerifier to validate ID token
- **User lookup**: Checks UserRepository.findByOauthIdAndAuthProvider for existing Google users
- **Create-or-link logic**:
  - If user exists by oauthId+GOOGLE → return existing user (returning user flow)
  - If email exists with LOCAL provider → return 409 conflict error (no silent merging)
  - If email free → create new User with authProvider=GOOGLE, password=null, oauthId=googleId
- **JWT generation**: Same JwtTokenProvider flow as login/register endpoints
- **Response shape**: AuthResponse{token, tokenType, email, name} - identical to existing endpoints
- **Error handling**: 401 for invalid tokens, 409 for email conflicts, 500 for unexpected errors

## Deviations from Plan

None - plan executed exactly as written.

## Key Technical Decisions

**1. Token Verification Strategy**
- **Decision**: Use google-api-client's GoogleIdTokenVerifier instead of manual JWT parsing
- **Why**: Library handles all Google-specific validation (key rotation, cert caching, audience checks)
- **Impact**: Robust, maintained, reduces security risk

**2. Account Conflict Handling**
- **Decision**: Return 409 when email exists with different auth provider
- **Why**: User should explicitly decide how to handle account collision (link accounts, use different email, etc.)
- **Alternative rejected**: Silent account merge - too risky, user might not realize accounts are merged

**3. OAuth User Password Field**
- **Decision**: Set password=null for OAuth users
- **Why**: OAuth users don't have passwords (authenticated via Google)
- **Impact**: Prevents OAuth users from accidentally using LOCAL login

## Architecture

### Request Flow
```
Frontend (Google Identity Services)
  ↓ User clicks "Sign in with Google"
  ↓ Google popup → user authenticates
  ↓ Google returns ID token to frontend
  ↓
  POST /api/auth/google {idToken: "..."}
  ↓
AuthController.googleLogin()
  ↓
GoogleTokenVerifier.verify()
  ↓ Validates with Google
  ↓ Returns payload {sub, email, name, email_verified}
  ↓
UserRepository.findByOauthIdAndAuthProvider()
  ↓ Found? → Use existing user
  ↓ Not found? → Check email collision → Create new user
  ↓
JwtTokenProvider.generateToken()
  ↓
AuthResponse {token, email, name}
```

### Data Model
```java
User {
  email: "user@gmail.com"
  password: null  // OAuth users don't have passwords
  authProvider: GOOGLE  // Distinguishes from LOCAL users
  oauthId: "google-user-id-12345"  // Google's 'sub' claim
  emailVerified: true  // From Google payload
}
```

## Must-Haves Verification

- [x] **Truth 1**: POST /api/auth/google accepts a Google ID token and returns a JWT AuthResponse
  - Verified: Endpoint exists, accepts GoogleAuthRequest{idToken}, returns AuthResponse{token, email, name}

- [x] **Truth 2**: First-time Google user gets an account auto-created with authProvider=GOOGLE and oauthId set
  - Verified: New user creation in googleLogin() sets authProvider=GOOGLE, oauthId=googleId, password=null

- [x] **Truth 3**: Returning Google user is matched by oauthId+GOOGLE and logged into existing account
  - Verified: UserRepository.findByOauthIdAndAuthProvider(googleId, AuthProvider.GOOGLE) used before email check

- [x] **Truth 4**: Duplicate email with different auth provider returns clear error (no silent account merge)
  - Verified: 409 Conflict returned with message "An account with this email already exists. Please sign in with your email and password."

## Next Steps

**For Phase 07 Plan 02 (Frontend Integration)**:
1. Install @react-oauth/google or use Google Identity Services script
2. Add Google Sign-In button to login/register pages
3. On success, send idToken to POST /api/auth/google
4. Store returned JWT token in authStore (same flow as LOCAL auth)
5. Update auth UI to show Google profile pictures

**User Setup Required** (documented in plan's user_setup section):
- Create OAuth 2.0 Client ID in Google Cloud Console
- Add authorized JavaScript origins (localhost:3000 + production URL)
- Set GOOGLE_OAUTH_CLIENT_ID environment variable in backend .env

## Self-Check: PASSED

**Created files exist:**
- [x] Home Radar/src/main/java/com/sree/homeradar/service/GoogleTokenVerifier.java
- [x] Home Radar/src/main/java/com/sree/homeradar/model/dto/GoogleAuthRequest.java

**Modified files exist:**
- [x] Home Radar/pom.xml (google-api-client dependency)
- [x] Home Radar/src/main/resources/application.yml (google.oauth.client-id)
- [x] Home Radar/.env.example (GOOGLE_OAUTH_CLIENT_ID)
- [x] Home Radar/src/main/java/com/sree/homeradar/controller/AuthController.java (googleLogin method)

**Commits exist:**
- [x] 00671e9: feat(07-01): add Google token verification service and DTO
- [x] 44fafb0: feat(07-01): add POST /api/auth/google endpoint with OAuth flow

**Verification commands passed:**
```bash
# Project compiles without errors
cd "Home Radar" && ./mvnw compile -q
# ✓ PASSED (no errors)

# AuthController contains googleLogin endpoint
grep -n "googleLogin" Home\ Radar/src/main/java/com/sree/homeradar/controller/AuthController.java
# ✓ PASSED (method exists at line with @PostMapping("/google"))

# GoogleTokenVerifier exists with verify method
grep -n "public GoogleIdToken.Payload verify" Home\ Radar/src/main/java/com/sree/homeradar/service/GoogleTokenVerifier.java
# ✓ PASSED (verify method exists)

# application.yml has google.oauth.client-id
grep "client-id" Home\ Radar/src/main/resources/application.yml
# ✓ PASSED (google.oauth.client-id: ${GOOGLE_OAUTH_CLIENT_ID:})
```

---

**Duration**: 3 minutes 20 seconds
**Commits**: 2 task commits (feat)
**Result**: All tasks complete, all verification passed, no deviations
