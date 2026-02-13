# JWT Authentication Guide for HomeRadar

## Table of Contents
1. [What is JWT?](#what-is-jwt)
2. [JWT Structure](#jwt-structure)
3. [Encoding vs Hashing vs HMAC](#encoding-vs-hashing-vs-hmac)
4. [Header, Payload, Signature - Deep Dive](#header-payload-signature---deep-dive)
5. [How Tampering Detection Works](#how-tampering-detection-works)
6. [How JWT Authentication Works](#how-jwt-authentication-works)
7. [Access Tokens vs Refresh Tokens](#access-tokens-vs-refresh-tokens)
8. [Why Use JWT?](#why-use-jwt)
9. [Spring Security + JWT Implementation](#spring-security--jwt-implementation)
10. [Security Best Practices](#security-best-practices)
11. [Testing JWT](#testing-jwt)
12. [Quick Reference](#quick-reference)

---

## What is JWT?

**JWT (JSON Web Token)** is a compact, URL-safe way to represent claims between two parties. Think of it as a "digital passport" that proves who you are.

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

This looks like random text, but it's actually three parts separated by dots (`.`).

---

## JWT Structure

```
HEADER.PAYLOAD.SIGNATURE
```

### 1. Header
```json
{
  "alg": "HS256",    // Algorithm used for signing
  "typ": "JWT"       // Type of token
}
```
This is Base64Url encoded → `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9`

### 2. Payload (Claims)
```json
{
  "sub": "1234567890",     // Subject (user ID)
  "name": "John Doe",      // Custom claim
  "email": "john@test.com",
  "iat": 1516239022,       // Issued At (timestamp)
  "exp": 1516242622        // Expiration (timestamp)
}
```
This is Base64Url encoded → `eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4ifQ`

### 3. Signature
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key
)
```
This ensures the token hasn't been tampered with.

---

## Encoding vs Hashing vs HMAC

Understanding these three concepts is crucial for understanding JWT security.

### Encoding (Reversible)

**Purpose:** Convert data to a different format for transmission. NOT for security.

```
Original:  {"alg":"HS256"}
Encoded:   eyJhbGciOiJIUzI1NiJ9
Decoded:   {"alg":"HS256"}  ← Can get original back!
```

| Property | Value |
|----------|-------|
| Reversible? | ✅ Yes - anyone can decode |
| Needs key? | ❌ No |
| Purpose | Data format conversion, safe transmission |
| Examples | Base64, Base64Url, URL encoding, UTF-8 |

**⚠️ Important:** Base64 is NOT encryption. Anyone can decode it. JWT header and payload are just encoded, not encrypted!

```bash
# You can decode Base64 easily:
echo "eyJhbGciOiJIUzI1NiJ9" | base64 -d
# Output: {"alg":"HS256"}
```

---

### Hashing (One-Way)

**Purpose:** Create a fixed-size "fingerprint" of data. Used for password storage.

```
Original:  "password123"
Hashed:    $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.Aeb...
Original:  ??? ← CANNOT get it back!
```

| Property | Value |
|----------|-------|
| Reversible? | ❌ No - impossible to reverse |
| Needs key? | ❌ No (but can add "salt") |
| Purpose | Password storage, data integrity verification |
| Examples | SHA-256, BCrypt, Argon2, MD5 (deprecated) |

**Key properties of hashing:**

1. **Deterministic:** Same input always produces same output
```
hash("hello") → 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c
hash("hello") → 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c  (same!)
```

2. **Avalanche effect:** Small change = completely different hash
```
hash("hello") → 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c
hash("Hello") → 185f8db32271fe25f561a6fc938b2e264306ec30  (totally different!)
```

3. **Fixed size output:** Any input size produces same length hash
```
hash("hi")           → 64 characters
hash("very long...") → 64 characters
```

---

### HMAC (Hashing WITH a Key)

**Purpose:** Create a signature that proves authenticity. Used in JWT signatures.

```
HMAC-SHA256("message", "secret-key") → signature
```

| Property | Value |
|----------|-------|
| Reversible? | ❌ No |
| Needs key? | ✅ Yes - secret key required |
| Purpose | Verify data wasn't tampered AND came from trusted source |
| Examples | HMAC-SHA256, HMAC-SHA512 |

**Why HMAC, not just hash?**
- Regular hash: Anyone can compute `hash("message")`
- HMAC: Only someone with the secret key can compute `HMAC("message", secret)`

**This is what JWT uses for its signature!**

---

### Visual Comparison

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ENCODING vs HASHING vs HMAC                              │
└─────────────────────────────────────────────────────────────────────────────┘

ENCODING (Base64):
┌──────────┐       encode        ┌──────────────┐       decode        ┌──────────┐
│  Hello   │  ──────────────►   │   SGVsbG8=   │  ──────────────►   │  Hello   │
└──────────┘      (no key)       └──────────────┘      (no key)       └──────────┘
                                  Anyone can do this!


HASHING (SHA-256):
┌──────────┐       hash          ┌──────────────────────────────────────────────┐
│ password │  ──────────────►   │  5e884898da28047d91ef669b8b23a6b7...         │
└──────────┘      (no key)       └──────────────────────────────────────────────┘
                                  Cannot reverse! Same input = same output.


HMAC (HMAC-SHA256):
┌──────────┐       HMAC          ┌──────────────────────────────────────────────┐
│ message  │  ──────────────►   │  a1b2c3d4e5f6...                              │
└──────────┘   + secret key      └──────────────────────────────────────────────┘
                   │              Without key, cannot reproduce this signature!
                   ▼
            "my-secret-key"
```

---

## Header, Payload, Signature - Deep Dive

### Header - Detailed

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

| Field | Full Name | Description | Common Values |
|-------|-----------|-------------|---------------|
| `alg` | Algorithm | Signing algorithm | `HS256`, `HS384`, `HS512`, `RS256`, `ES256` |
| `typ` | Type | Token type | Always `JWT` |

**Algorithm choices:**

| Algorithm | Type | Description |
|-----------|------|-------------|
| `HS256` | Symmetric | Same secret key to sign and verify. Simple, fast. |
| `HS384` | Symmetric | Same as HS256 but with SHA-384 (more secure) |
| `HS512` | Symmetric | Same as HS256 but with SHA-512 (most secure symmetric) |
| `RS256` | Asymmetric | Private key signs, public key verifies. Good for distributed systems. |
| `ES256` | Asymmetric | Elliptic curve. Smaller signatures, same security. |

**For HomeRadar:** We use `HS256` - simple and sufficient for a single-server application.

---

### Payload - Detailed

```json
{
  "sub": "12345",
  "email": "john@test.com",
  "name": "John Doe",
  "roles": ["USER", "ADMIN"],
  "iat": 1704067200,
  "exp": 1704070800
}
```

**Registered Claims (Standard):**

| Claim | Name | Description | Example |
|-------|------|-------------|---------|
| `sub` | Subject | Who the token is about (user ID) | `"12345"` |
| `iat` | Issued At | When token was created (Unix timestamp) | `1704067200` |
| `exp` | Expiration | When token expires (Unix timestamp) | `1704070800` |
| `iss` | Issuer | Who created the token | `"homeradar.com"` |
| `aud` | Audience | Who the token is intended for | `"homeradar-api"` |
| `nbf` | Not Before | Token not valid before this time | `1704067200` |
| `jti` | JWT ID | Unique identifier for the token | `"abc-123-def"` |

**Custom Claims (Your data):**

| Claim | Description |
|-------|-------------|
| `email` | User's email |
| `name` | User's display name |
| `roles` | User's roles/permissions |
| Any custom field | Whatever your app needs |

**⚠️ Warning:** Payload is NOT encrypted! Never put sensitive data here:
- ❌ Passwords
- ❌ Credit card numbers
- ❌ Social security numbers
- ✅ User ID, email, roles (non-sensitive identifiers)

---

### Signature - Detailed

**How signature is created:**

```
Step 1: Encode header
        {"alg":"HS256","typ":"JWT"}
        → eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9

Step 2: Encode payload
        {"sub":"123","role":"USER"}
        → eyJzdWIiOiIxMjMiLCJyb2xlIjoiVVNFUiJ9

Step 3: Concatenate with dot
        eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJyb2xlIjoiVVNFUiJ9

Step 4: HMAC-SHA256 with secret key
        HMAC-SHA256(
            "eyJhbGci...9.eyJzdWI...9",
            "my-secret-key"
        )
        → SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c

Step 5: Final token
        eyJhbGci...9.eyJzdWI...9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
        └─ header ─┘ └─ payload ─┘ └────────── signature ──────────┘
```

**What the signature guarantees:**
1. ✅ Token wasn't modified (integrity)
2. ✅ Token came from someone who knows the secret (authenticity)

**What the signature does NOT provide:**
1. ❌ Encryption (payload is readable by anyone)
2. ❌ Protection if secret key is leaked

---

## How Tampering Detection Works

This is the core security mechanism of JWT.

### The Attack Scenario

**Original token created by server:**
```
Header:    {"alg":"HS256","typ":"JWT"}
Payload:   {"sub":"123","role":"USER"}
Secret:    my-secret-key (only server knows this)
```

**Attacker intercepts token and wants to change role to ADMIN:**
```
Original payload: {"sub":"123","role":"USER"}
Modified payload: {"sub":"123","role":"ADMIN"}
```

### Why The Attack Fails

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TAMPERING DETECTION FLOW                             │
└─────────────────────────────────────────────────────────────────────────────┘

ORIGINAL TOKEN (Valid):
┌──────────────────┬────────────────────┬──────────────────┐
│   Header         │   Payload          │   Signature      │
│   eyJhbGci...    │   role: "USER"     │   abc123xyz      │
└──────────────────┴────────────────────┴──────────────────┘
                           │                     │
                           └──────────┬──────────┘
                                      │
                         HMAC(header.payload, secret)
                                      │
                                      ▼
                            Calculated: abc123xyz
                            Received:   abc123xyz
                                      ✅ MATCH!


TAMPERED TOKEN (Invalid):
┌──────────────────┬────────────────────┬──────────────────┐
│   Header         │   Payload          │   Signature      │
│   eyJhbGci...    │   role: "ADMIN"    │   abc123xyz      │ ← Old signature!
└──────────────────┴────────────────────┴──────────────────┘
                           │                     │
                           └──────────┬──────────┘
                                      │
                         HMAC(header.payload, secret)
                                      │
                                      ▼
                            Calculated: def456uvw  ← Different!
                            Received:   abc123xyz
                                      ❌ MISMATCH! REJECT!
```

### Step-by-Step: What Happens

**1. Attacker modifies the token:**
```
Original payload: eyJzdWIiOiIxMjMiLCJyb2xlIjoiVVNFUiJ9
                  (decodes to: {"sub":"123","role":"USER"})

Modified payload: eyJzdWIiOiIxMjMiLCJyb2xlIjoiQURNSU4ifQ
                  (decodes to: {"sub":"123","role":"ADMIN"})

Attacker's token: eyJhbGci...9.eyJzdWIi...ifQ.abc123xyz
                                    ↑              ↑
                            Modified payload   Old signature
```

**2. Server receives and verifies:**
```java
// Pseudocode of what server does:
public boolean validateToken(String token) {
    String[] parts = token.split("\\.");
    String header = parts[0];
    String payload = parts[1];              // Modified by attacker
    String receivedSignature = parts[2];    // Old signature

    // Server recalculates signature using ITS secret key
    String calculatedSignature = hmacSha256(
        header + "." + payload,    // Uses the MODIFIED payload
        SECRET_KEY                 // Only server knows this
    );

    // Compare signatures
    if (receivedSignature.equals(calculatedSignature)) {
        return true;   // Valid
    } else {
        return false;  // TAMPERED! Signatures don't match
    }
}
```

**3. Why attacker can't create valid signature:**
```
To create valid signature, attacker needs:
  HMAC-SHA256(header.modifiedPayload, ???)
                                      ↑
                        SECRET KEY - Attacker doesn't have this!

Secret key is:
  - Stored only on server
  - Never sent to client
  - Never included in token
  - Never transmitted over network
```

### Summary Table

| Scenario | Signature Match? | Result |
|----------|------------------|--------|
| Token unchanged | ✅ Yes | Accepted |
| Payload modified, old signature | ❌ No | Rejected |
| Payload modified, attacker creates new signature | ❌ Impossible without secret | Rejected |
| Secret key compromised | ✅ Yes | Accepted (security breach!) |

**The entire security of JWT relies on keeping the secret key SECRET.**

---

## How JWT Authentication Works

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           JWT AUTHENTICATION FLOW                            │
└─────────────────────────────────────────────────────────────────────────────┘

REGISTRATION (One-time):
┌────────┐                                              ┌────────────┐
│ Client │                                              │   Server   │
└───┬────┘                                              └─────┬──────┘
    │                                                         │
    │  1. POST /api/auth/register                             │
    │     { email, password, name }                           │
    │ ──────────────────────────────────────────────────────► │
    │                                                         │
    │                      2. Hash password with BCrypt       │
    │                         Store user in database          │
    │                                                         │
    │  3. Return success                                      │
    │ ◄────────────────────────────────────────────────────── │
    │                                                         │


LOGIN:
┌────────┐                                              ┌────────────┐
│ Client │                                              │   Server   │
└───┬────┘                                              └─────┬──────┘
    │                                                         │
    │  1. POST /api/auth/login                                │
    │     { email, password }                                 │
    │ ──────────────────────────────────────────────────────► │
    │                                                         │
    │                      2. Find user by email              │
    │                         Verify password with BCrypt     │
    │                         Generate JWT token              │
    │                                                         │
    │  3. Return JWT token                                    │
    │     { token: "eyJhbGc..." }                             │
    │ ◄────────────────────────────────────────────────────── │
    │                                                         │
    │  4. Store token (localStorage/memory)                   │
    │                                                         │


ACCESSING PROTECTED RESOURCES:
┌────────┐                                              ┌────────────┐
│ Client │                                              │   Server   │
└───┬────┘                                              └─────┬──────┘
    │                                                         │
    │  1. GET /api/users/me                                   │
    │     Header: Authorization: Bearer eyJhbGc...            │
    │ ──────────────────────────────────────────────────────► │
    │                                                         │
    │                      2. Extract token from header       │
    │                         Verify signature                │
    │                         Check expiration                │
    │                         Extract user info               │
    │                                                         │
    │  3. Return protected data                               │
    │ ◄────────────────────────────────────────────────────── │
    │                                                         │
```

---

## Access Tokens vs Refresh Tokens

### The Problem

If an access token is valid for 30 days and gets stolen, the attacker has access for 30 days. We can't easily revoke it (JWT is stateless).

### The Solution: Two Tokens

| Token | Lifetime | Stored Where | Purpose |
|-------|----------|--------------|---------|
| **Access Token** | 15 min - 1 hour | Memory (client) | Used for every API request |
| **Refresh Token** | 7 - 30 days | HttpOnly cookie or secure storage | Used ONLY to get new access token |

### How It Works

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          REFRESH TOKEN FLOW                                  │
└─────────────────────────────────────────────────────────────────────────────┘

1. USER LOGS IN
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── login ───────────────►  │   Server   │
   └────────┘                              └────────────┘
                                                  │
                  ◄── access token (15 min) ──────┤
                  ◄── refresh token (7 days) ─────┘


2. USER MAKES API CALLS (for 15 minutes)
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── API + access token ──►  │   Server   │
   └────────┘  ◄── data ─────────────────  └────────────┘


3. ACCESS TOKEN EXPIRES
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── API + expired token ─►  │   Server   │
   └────────┘  ◄── 401 Unauthorized ─────  └────────────┘


4. CLIENT REFRESHES TOKEN
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── refresh token ───────►  │   Server   │
   └────────┘                              └────────────┘
                                                  │
                  ◄── NEW access token (15 min) ──┘


5. CONTINUE MAKING API CALLS
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── API + new token ─────►  │   Server   │
   └────────┘  ◄── data ─────────────────  └────────────┘


6. AFTER 7 DAYS - REFRESH TOKEN EXPIRES
   ┌────────┐                              ┌────────────┐
   │ Client │  ─── expired refresh ─────►  │   Server   │
   └────────┘  ◄── 401 - Please login ───  └────────────┘
```

### Why This Is More Secure

| Aspect | Access Token Only (30 days) | Access + Refresh Tokens |
|--------|----------------------------|-------------------------|
| Token sent with every request | 30-day token exposed constantly | 15-min token exposed, refresh rarely sent |
| If access token stolen | Attacker has 30 days | Attacker has only 15 minutes |
| If refresh token stolen | N/A | Can revoke it server-side (stored in DB) |
| User convenience | Login once per 30 days | Login once per 7 days |

### Refresh Token Storage

Refresh tokens CAN be stored server-side (in database), allowing:
- Revocation (logout from all devices)
- Tracking active sessions
- Detecting stolen tokens (token reuse detection)

```
┌─────────────────────────────────────────┐
│         REFRESH_TOKENS TABLE            │
├─────────────────────────────────────────┤
│ id
│ user_id
│ token_hash        ← Store hash, not token
│ expires_at
│ created_at
│ device_info       ← "Chrome on Windows"
│ is_revoked        ← For logout
└─────────────────────────────────────────┘
```

---

## Why Use JWT?

### Stateless
- Server doesn't store session data
- Each request contains all needed info
- Easy to scale (any server can verify the token)

### Self-contained
- Token contains user info (no database lookup needed for basic info)
- Reduces database queries

### Secure
- Signed with secret key (can't be tampered)
- Can set expiration time
- Can be encrypted if needed

---

## Spring Security + JWT Implementation

### Components We Need

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SPRING SECURITY ARCHITECTURE                         │
└─────────────────────────────────────────────────────────────────────────────┘

  HTTP Request
       │
       ▼
┌──────────────────┐
│  Security Filter │ ◄── JwtAuthenticationFilter (we create this)
│      Chain       │     - Extracts token from "Authorization" header
└────────┬─────────┘     - Validates token
         │               - Sets authentication in SecurityContext
         ▼
┌──────────────────┐
│ SecurityContext  │ ◄── Holds the authenticated user
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│   Controller     │ ◄── Can now access authenticated user
└──────────────────┘
```

### Files We'll Create

```
security/
├── JwtTokenProvider.java      # Creates and validates JWT tokens
├── JwtAuthenticationFilter.java   # Intercepts requests, validates token
├── UserDetailsServiceImpl.java    # Loads user from database
└── SecurityConfig.java            # Configures security rules

controller/
└── AuthController.java            # Login, register endpoints

model/dto/
├── LoginRequest.java
├── RegisterRequest.java
└── AuthResponse.java
```

---

## Step-by-Step Implementation

### Step 1: JwtTokenProvider
**Purpose:** Generate and validate JWT tokens

```java
// Key methods:
generateToken(UserDetails)  → Creates JWT from user info
validateToken(token)        → Checks if token is valid (signature + expiration)
getUsernameFromToken(token) → Extracts email from token
```

### Step 2: UserDetailsServiceImpl
**Purpose:** Load user from database for Spring Security

```java
// Implements UserDetailsService interface
loadUserByUsername(email) → Returns UserDetails object
```

### Step 3: JwtAuthenticationFilter
**Purpose:** Intercept every request and check for valid JWT

```java
// For each request:
1. Get "Authorization" header
2. Extract token (remove "Bearer " prefix)
3. Validate token
4. If valid, set authentication in SecurityContext
5. Continue filter chain
```

### Step 4: SecurityConfig
**Purpose:** Configure which endpoints need authentication

```java
// Configure:
- Which URLs are public (/api/auth/**)
- Which URLs need authentication (everything else)
- Add JwtAuthenticationFilter to filter chain
- Disable CSRF (not needed for stateless JWT)
- Set session management to STATELESS
```

### Step 5: AuthController
**Purpose:** Handle login and registration

```java
POST /api/auth/register  → Create new user
POST /api/auth/login     → Verify credentials, return JWT
```

---

## Security Flow in Detail

### Login Flow
```
1. User sends: POST /api/auth/login { email: "john@test.com", password: "secret" }

2. AuthController receives request

3. AuthenticationManager.authenticate() is called
   - UserDetailsServiceImpl.loadUserByUsername("john@test.com")
   - Loads user from database
   - BCrypt compares passwords

4. If valid:
   - JwtTokenProvider.generateToken(userDetails)
   - Returns: { "token": "eyJhbGc...", "type": "Bearer" }

5. If invalid:
   - Throws AuthenticationException
   - Returns: 401 Unauthorized
```

### Protected Request Flow
```
1. User sends: GET /api/users/me
   Header: Authorization: Bearer eyJhbGc...

2. JwtAuthenticationFilter intercepts

3. Extracts token from header

4. JwtTokenProvider.validateToken(token)
   - Checks signature (recalculates and compares)
   - Checks expiration (is exp > current time?)
   - Returns true/false

5. If valid:
   - Extract username from token
   - Load UserDetails from database
   - Set in SecurityContextHolder
   - Request continues to controller

6. If invalid:
   - Returns 401 Unauthorized
```

---

## Common JWT Claims

| Claim | Name | Description |
|-------|------|-------------|
| `sub` | Subject | Who the token is about (usually user ID) |
| `iat` | Issued At | When token was created |
| `exp` | Expiration | When token expires |
| `iss` | Issuer | Who issued the token |
| `aud` | Audience | Who the token is for |

---

## Security Best Practices

### 1. Token Storage (Client-side)
```
❌ localStorage  - Vulnerable to XSS attacks
❌ sessionStorage - Vulnerable to XSS attacks
✅ HttpOnly Cookie - Not accessible via JavaScript
✅ Memory - Lost on page refresh, but secure
```

### 2. Token Expiration
```
Access Token:  15 minutes - 1 hour (short-lived)
Refresh Token: 7 days - 30 days (used to get new access token)
```

### 3. Secret Key
```
❌ "secret"
❌ "mysecretkey"
✅ "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"  (256-bit)

Generate secure key:
$ openssl rand -base64 64
```

### 4. HTTPS
```
Always use HTTPS in production - tokens are visible in plain HTTP
```

### 5. Don't Store Sensitive Data in Payload
```
❌ password, credit card, SSN
✅ user ID, email, roles
```

---

## Testing JWT

### 1. Register a user
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com", "password":"password123", "name":"Test User"}'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com", "password":"password123"}'

# Response: {"token":"eyJhbGc...", "type":"Bearer"}
```

### 3. Access protected endpoint
```bash
curl -X GET http://localhost:8080/api/users/me \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## Debugging JWT

### Using jwt.io
1. Go to https://jwt.io
2. Paste your token
3. See decoded header and payload
4. Enter your secret to verify signature

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `Token expired` | exp claim is in the past | Login again, or use refresh token |
| `Invalid signature` | Wrong secret key, or token tampered | Check secret key configuration |
| `Malformed token` | Token doesn't have 3 parts | Check token format |
| `401 on all requests` | Token not being sent | Check Authorization header |

---

## Quick Reference

| Component | Responsibility |
|-----------|----------------|
| `JwtTokenProvider` | Create/validate tokens |
| `JwtAuthenticationFilter` | Check token on every request |
| `UserDetailsServiceImpl` | Load user from DB |
| `SecurityConfig` | Define security rules |
| `AuthController` | Login/register endpoints |
| `BCryptPasswordEncoder` | Hash/verify passwords |

---

## Next Steps

After implementing basic JWT:
1. Add refresh tokens
2. Add logout (token blacklist)
3. Add role-based access control
4. Add OAuth2 (Google, GitHub login)
