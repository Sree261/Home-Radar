# Phase 6: User Flows - Research

**Researched:** 2026-02-07
**Domain:** Next.js App Router navigation, authentication flows, route protection
**Confidence:** HIGH

## Summary

This research investigates Next.js App Router patterns for implementing secure, seamless user flows in a JWT-based authentication application. The phase focuses on five critical flow requirements: back navigation correctness, post-login redirects to intended destinations, route protection for unauthenticated users, proper logout with session clearing, and validation that all navigation links work without dead ends.

Next.js 16.1.4 (used in this project) provides several built-in mechanisms for handling these flows: the `redirect()` function for server-side redirects, `useRouter()` for client-side programmatic navigation, middleware (proxy.ts) for route protection, and URL query parameters for preserving intended destinations. The application currently uses Zustand with localStorage persistence for auth state, which requires careful coordination with Next.js navigation to avoid hydration mismatches and ensure proper session clearing on logout.

The standard approach is middleware-based route protection with session validation, post-login redirect preservation via URL query parameters, client-side navigation using Next.js `<Link>` components and `useRouter()` for programmatic cases, and comprehensive logout that clears both Zustand store and localStorage tokens before redirecting.

**Primary recommendation:** Implement middleware route protection with redirect URL preservation, enhance logout to clear all session artifacts, and validate all navigation paths against the file-system routes.

## Standard Stack

The established libraries/tools for Next.js App Router authentication flows:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.1.4 | App Router framework with built-in navigation and middleware | Official framework with native routing, middleware, and redirect capabilities |
| Zustand | 5.0.10 | Client-side state management with persistence | Lightweight, React-compatible, built-in localStorage persistence middleware |
| TypeScript | 5.x | Type safety for routes and auth state | Prevents navigation to non-existent routes at compile time |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| next/navigation | (built-in) | Provides `redirect()`, `useRouter()`, `usePathname()` | All client and server navigation |
| next/server | (built-in) | Provides `NextResponse.redirect()` for middleware | Route protection and conditional redirects |
| Zod | 4.3.6 | Validation for redirect URLs and auth payloads | Already in project, use for validating redirect parameters |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Middleware route protection | Client-side useEffect checks | Middleware is faster, prevents page flash, more secure |
| URL query params for redirect | Session storage | Query params survive page reloads and are shareable |
| Zustand persist | Next.js cookies | Zustand already implemented; cookies add server-side complexity |

**Installation:**
No additional packages needed. All required tools are already in the project.

## Architecture Patterns

### Current Application Route Structure
```
src/app/
├── (auth)/                 # Public auth routes
│   ├── login/page.tsx     # Login form (public)
│   └── register/page.tsx  # Registration form (public)
├── (dashboard)/           # Protected routes group
│   ├── layout.tsx         # Dashboard shell with Sidebar
│   ├── page.tsx           # Dashboard home (unused, redirects)
│   ├── analyze/page.tsx   # Analysis configuration & results
│   ├── history/page.tsx   # Saved properties list
│   └── profile/page.tsx   # User profile view/edit
├── layout.tsx             # Root layout with AuthHydrationProvider
└── page.tsx               # Landing page (public)
```

### Pattern 1: Middleware-Based Route Protection

**What:** Use a `middleware.ts` file at project root to intercept requests to protected routes and redirect unauthenticated users to login.

**When to use:** For protecting entire route groups (all `/dashboard/*` routes) with centralized authentication logic.

**Example:**
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check for auth token in cookie or Authorization header
  const token = request.cookies.get('token')?.value;

  const isProtectedRoute = request.nextUrl.pathname.startsWith('/analyze') ||
                          request.nextUrl.pathname.startsWith('/history') ||
                          request.nextUrl.pathname.startsWith('/profile');

  if (isProtectedRoute && !token) {
    // Preserve intended destination as redirect parameter
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$).*)',
  ],
};
```

**Source:** [Next.js Official Documentation - Adding Authentication](https://nextjs.org/learn/dashboard-app/adding-authentication)

### Pattern 2: Post-Login Redirect to Intended Destination

**What:** Capture the user's intended destination before redirecting to login, then redirect back after successful authentication.

**When to use:** When unauthenticated users try to access protected routes and should return to their original destination after login.

**Example:**
```typescript
// app/(auth)/login/page.tsx
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);

      // Redirect to intended destination or default
      const redirect = searchParams.get('redirect') || '/analyze';
      router.push(redirect);
    } catch (error) {
      // Handle error
    }
  };

  return (/* form */);
}
```

**Source:** [Medium - Redirect Users Back to Initial Page After Login](https://medium.com/@sassenthusiast/next-js-auth-tips-how-to-redirect-users-back-to-their-initial-page-after-login-1128e7c003e8)

### Pattern 3: Comprehensive Logout with Session Clearing

**What:** Clear all authentication artifacts (Zustand store, localStorage tokens, cookies) and redirect to a safe public page.

**When to use:** When user clicks logout button or session expires.

**Example:**
```typescript
// stores/authStore.ts
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // ... other state

      logout: () => {
        // 1. Clear API tokens from localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        }

        // 2. Reset Zustand auth state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });

        // 3. Clear persisted Zustand storage
        useAuthStore.persist.clearStorage();
      },
    }),
    { name: 'homeradar-auth' }
  )
);

// components/layout/Sidebar.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export function Sidebar() {
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout(); // Clears store and localStorage
    router.push('/'); // Redirect to landing page
  };

  return (
    <button onClick={handleLogout}>
      Logout
    </button>
  );
}
```

**Source:** [Medium - Setting Up Logout in Next.js](https://medium.com/@truebillionhari/setting-up-logout-in-next-js-1019d7114414)

### Pattern 4: Back Navigation with Fallback

**What:** Use `router.back()` for browser history navigation with a fallback for users who navigated directly to a page.

**When to use:** For "back" or "cancel" buttons that should return to the previous page.

**Example:**
```typescript
'use client';

import { useRouter } from 'next/navigation';

export function BackButton() {
  const router = useRouter();

  const handleBack = () => {
    // Check if there's history to go back to
    if (window.history.length > 1) {
      router.back();
    } else {
      // Fallback to a safe default route
      router.push('/analyze');
    }
  };

  return (
    <button onClick={handleBack}>
      <span className="material-symbols-outlined">arrow_back</span>
      Back
    </button>
  );
}
```

**Source:** [Next.js Documentation - useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router)

### Pattern 5: Type-Safe Navigation Links

**What:** Use Next.js `<Link>` components with TypeScript to ensure all navigation targets exist.

**When to use:** For all static navigation links in sidebars, navbars, and page content.

**Example:**
```typescript
// components/layout/Sidebar.tsx
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/analyze', icon: 'search', label: 'Search' },
  { href: '/history', icon: 'bookmark', label: 'Saved Properties' },
  { href: '/profile', icon: 'person', label: 'Profile' },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={pathname === item.href ? 'active' : ''}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
```

### Anti-Patterns to Avoid

- **Client-side auth checks in useEffect:** Creates flash of protected content before redirect; use middleware instead
- **Storing sensitive data in localStorage without encryption:** JWT tokens in localStorage are acceptable for this use case, but passwords or sensitive PII should never be stored client-side
- **Using `router.push()` instead of `<Link>`:** Breaks prefetching and server-side optimizations; use `<Link>` for static navigation
- **Ignoring the redirect parameter after login:** Users get frustrated when sent to dashboard instead of their intended destination
- **Not clearing all session artifacts on logout:** Leads to stale state and potential security issues

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Route protection | Custom HOCs or useEffect checks | Next.js middleware | Middleware runs before page render, preventing flash of content and eliminating client-side race conditions |
| Session persistence | Custom localStorage wrapper | Zustand persist middleware | Already implemented, handles serialization, SSR hydration, and storage events |
| Navigation state tracking | Custom history management | Next.js `useRouter()` and `usePathname()` | Built-in, handles App Router complexities, integrates with prefetching |
| Redirect URL validation | Custom URL parsing | Zod schema validation | Already in project, prevents open redirect vulnerabilities |
| Link validation | Runtime checks | TypeScript + file-system routes | Compile-time safety, catches broken links before deployment |

**Key insight:** Next.js App Router provides comprehensive navigation primitives. Custom solutions often miss edge cases like SSR hydration, prefetching, concurrent rendering, and streaming.

## Common Pitfalls

### Pitfall 1: Middleware Token Access with localStorage

**What goes wrong:** Middleware runs on Edge Runtime and cannot access localStorage. If auth token is only in localStorage (via Zustand persist), middleware cannot validate authentication.

**Why it happens:** Next.js middleware executes before page rendering, often on Edge servers without access to browser APIs like localStorage.

**How to avoid:** Store authentication token in cookies (readable by middleware) in addition to or instead of localStorage. Alternatively, duplicate token to Authorization header or cookie on each request.

**Warning signs:** Protected routes accessible without authentication; middleware always redirects to login even when user is logged in.

**Current project state:** Tokens are stored in localStorage only (`authStore.ts` line 45, 68, 79-80). Middleware cannot read these.

### Pitfall 2: SSR Hydration Mismatch with Auth State

**What goes wrong:** Server renders page assuming user is logged out, but client hydrates with logged-in state from localStorage, causing React hydration error.

**Why it happens:** Server has no access to localStorage during SSR. Zustand persists state in localStorage, which is only available client-side.

**How to avoid:** Use `skipHydration: true` in Zustand persist config and manually rehydrate after mount. Already implemented in `authStore.ts` (line 112) and `AuthHydrationProvider.tsx`.

**Warning signs:** Console errors about hydration mismatch; flashing/jumping UI on page load; inconsistent initial render.

**Current project state:** Already mitigated with `skipHydration` and `AuthHydrationProvider`.

### Pitfall 3: Redirect Loops Between Login and Protected Routes

**What goes wrong:** Middleware redirects to login, login page redirects back to dashboard, creating infinite loop.

**Why it happens:** Middleware lacks proper authentication state checks, or login page has redirect logic that conflicts with middleware.

**How to avoid:**
- Middleware should check token validity, not just presence
- Login/register pages should be excluded from middleware matcher
- Post-login redirect should use query param, not hardcoded route

**Warning signs:** Browser shows "too many redirects" error; URL rapidly changes between `/login` and `/analyze`.

### Pitfall 4: Stale Auth State After Logout

**What goes wrong:** User clicks logout but can still access protected routes or sees logged-in UI state.

**Why it happens:** Logout clears store but not localStorage, or clears localStorage but not store. Zustand persist rehydrates stale data.

**How to avoid:** Clear both store state and persisted storage explicitly:
```typescript
logout: () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  set({ user: null, token: null, isAuthenticated: false });
  useAuthStore.persist.clearStorage(); // Critical: clear persisted store
}
```

**Warning signs:** User logged out but still sees their name/email; protected routes accessible after logout.

**Current project state:** `authStore.ts` logout (line 88-95) clears tokens and state but does NOT call `persist.clearStorage()`.

### Pitfall 5: Lost Redirect Destination on Page Reload

**What goes wrong:** User tries to access `/analyze`, redirected to `/login?redirect=/analyze`, reloads page, redirect parameter is lost.

**Why it happens:** Query parameters are not preserved across manual page reloads unless part of the current URL.

**How to avoid:** URL query parameters persist across reloads as long as the user doesn't navigate away. Login page should read from `searchParams` and use that value after authentication.

**Warning signs:** Users redirected to default route instead of intended destination after login.

### Pitfall 6: Dead Links from Hardcoded Routes

**What goes wrong:** Navigation links point to routes that don't exist, causing 404 errors.

**Why it happens:** Route structure changed but hardcoded link strings weren't updated. No compile-time validation for route strings.

**How to avoid:**
- Centralize route definitions as constants
- Use TypeScript const assertions for route arrays
- Run link validation in CI/CD (crawl sitemap, check all hrefs)

**Warning signs:** Users report broken links; 404 errors in analytics; navigation links that don't work.

**Validation approach:**
```typescript
// lib/routes.ts
export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ANALYZE: '/analyze',
  HISTORY: '/history',
  PROFILE: '/profile',
} as const;

// Use in components
<Link href={ROUTES.ANALYZE}>Analyze</Link>
```

## Code Examples

Verified patterns from official sources and current project implementation:

### Current Auth Store Logout (Needs Enhancement)

```typescript
// src/stores/authStore.ts (current implementation)
// Source: Project codebase

logout: () => {
  authApi.logout(); // Clears localStorage tokens
  set({
    user: null,
    token: null,
    isAuthenticated: false,
    error: null,
  });
  // MISSING: persist.clearStorage() - will cause stale state rehydration
},
```

### Enhanced Logout with Full Session Clearing

```typescript
// Recommended enhancement
// Source: Zustand documentation + Next.js patterns

logout: () => {
  // 1. Clear API-managed tokens
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }

  // 2. Reset store state
  set({
    user: null,
    token: null,
    isAuthenticated: false,
    error: null,
  });

  // 3. Clear Zustand persisted storage
  useAuthStore.persist.clearStorage();
},
```

### Middleware with Token Validation

```typescript
// middleware.ts (to be created)
// Source: https://nextjs.org/docs/app/guides/redirecting

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected route patterns
const PROTECTED_ROUTES = ['/analyze', '/history', '/profile'];
const PUBLIC_ROUTES = ['/', '/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some(route =>
    pathname.startsWith(route)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // Check for authentication token in cookie
  const token = request.cookies.get('token')?.value;

  if (!token) {
    // Preserve intended destination
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // TODO: Validate token signature/expiry if needed
  // For now, presence check is sufficient

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images).*)',
  ],
};
```

### Login with Redirect Preservation

```typescript
// app/(auth)/login/page.tsx (enhancement to existing)
// Source: https://medium.com/@sassenthusiast/next-js-auth-tips-how-to-redirect-users-back-to-their-initial-page-after-login-1128e7c003e8

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { z } from 'zod';

// Validate redirect URL to prevent open redirect attacks
const redirectSchema = z.string().startsWith('/').max(200);

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, error } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await login(email, password);

      // Get and validate redirect parameter
      const rawRedirect = searchParams.get('redirect');
      const redirect = redirectSchema.safeParse(rawRedirect).success
        ? rawRedirect
        : '/analyze'; // Default safe fallback

      router.push(redirect);
    } catch (error) {
      // Error handled by store
    }
  };

  return (/* existing form */);
}
```

### Sidebar Logout with Navigation

```typescript
// components/layout/Sidebar.tsx (enhancement to existing)
// Source: Project codebase + Next.js patterns

'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export function Sidebar() {
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    // Clear all session data
    logout();

    // Redirect to landing page
    router.push('/');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex touch-target items-center justify-center"
      title="Logout"
    >
      <span className="material-symbols-outlined text-lg">logout</span>
    </button>
  );
}
```

### Route Constants for Type Safety

```typescript
// lib/routes.ts (new file to create)
// Source: Community best practice

export const ROUTES = {
  // Public routes
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  // Protected routes
  ANALYZE: '/analyze',
  HISTORY: '/history',
  PROFILE: '/profile',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];

// Helper to check if route is protected
export const PROTECTED_ROUTES: RoutePath[] = [
  ROUTES.ANALYZE,
  ROUTES.HISTORY,
  ROUTES.PROFILE,
];

export function isProtectedRoute(path: string): boolean {
  return PROTECTED_ROUTES.some(route => path.startsWith(route));
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pages Router with getServerSideProps | App Router with Server Components | Next.js 13 (2022) | Route protection now uses middleware instead of per-page logic |
| NextAuth.js v4 | Auth.js / NextAuth v5 | 2023-2024 | Simplified API, better Edge Runtime support |
| Client-side only auth checks | Middleware + Server Components | Next.js 13+ | Eliminates flash of protected content, improves security |
| Storing tokens in cookies only | Hybrid approach (cookies + localStorage) | Ongoing | Middleware can read cookies, client can read localStorage |
| Manual redirect tracking | URL query parameters | Standard practice | More reliable, survives page reloads |

**Deprecated/outdated:**
- **getServerSideProps for auth:** Replaced by middleware in App Router
- **useEffect for route protection:** Replaced by middleware for better UX and security
- **NextAuth.js v4 patterns:** v5 (Auth.js) has different API surface
- **Storing auth state in Context API:** Zustand with persistence is more ergonomic

## Open Questions

Things that couldn't be fully resolved:

1. **Token Storage Strategy**
   - What we know: Tokens currently in localStorage only; middleware cannot read localStorage
   - What's unclear: Whether to duplicate tokens to cookies, use httpOnly cookies, or enhance authApi to set cookies on login
   - Recommendation: Store token in httpOnly cookie (set by backend on login) for middleware access, keep localStorage copy for client-side API calls. Requires backend changes.

2. **Middleware Token Validation Depth**
   - What we know: Middleware can check token presence in cookies
   - What's unclear: Should middleware validate token signature/expiry, or trust that API calls will fail if token is invalid?
   - Recommendation: Optimistic check (presence only) for performance. Backend validates on each API call. False positives (expired token) handled gracefully by API 401 responses triggering logout.

3. **Dashboard Home Route Purpose**
   - What we know: `(dashboard)/page.tsx` exists but isn't used (users always go to `/analyze`)
   - What's unclear: Should it redirect to `/analyze`, show a welcome screen, or be removed?
   - Recommendation: Either redirect to `/analyze` or show a dashboard home with recent activity. Validate against FLOW-05 requirements.

4. **404 Handling for Protected Routes**
   - What we know: File-system routing means missing routes return 404
   - What's unclear: Should 404 on protected routes redirect to login (user might not be authed) or show 404 (route doesn't exist)?
   - Recommendation: Show 404 for authenticated users, redirect to login for unauthenticated users (middleware handles this).

## Sources

### Primary (HIGH confidence)
- [Next.js Official Documentation - redirect()](https://nextjs.org/docs/app/api-reference/functions/redirect) - Redirect function API and usage patterns
- [Next.js Official Documentation - Redirecting Guide](https://nextjs.org/docs/app/guides/redirecting) - Comprehensive guide to all redirect methods
- [Next.js Official Documentation - Adding Authentication](https://nextjs.org/learn/dashboard-app/adding-authentication) - Official authentication patterns for App Router
- [Next.js Official Documentation - useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router) - Client-side navigation API
- [Zustand Official Documentation - Persisting Store Data](https://zustand.docs.pmnd.rs/integrations/persisting-store-data) - Persist middleware usage and best practices

### Secondary (MEDIUM confidence)
- [Medium - Next.js Auth Tips: Redirect After Login](https://medium.com/@sassenthusiast/next-js-auth-tips-how-to-redirect-users-back-to-their-initial-page-after-login-1128e7c003e8) - Post-login redirect pattern with query parameters
- [DEV Community - Fixing Next.js Authentication Redirects](https://dev.to/dalenguyen/fixing-nextjs-authentication-redirects-preserving-deep-links-after-login-pkk) - Preserving deep links after login
- [Medium - Setting Up Logout in Next.js](https://medium.com/@truebillionhari/setting-up-logout-in-next-js-1019d7114414) - Logout implementation with session clearing
- [Medium - Managing User Sessions with Zustand](https://medium.com/@jkc5186/managing-user-sessions-with-zustand-in-react-5bf30f6bc536) - Zustand for authentication state management
- [Clerk Documentation - clerkMiddleware()](https://clerk.com/docs/reference/nextjs/clerk-middleware) - Professional auth middleware patterns (reference for structure)
- [Auth.js Documentation - Protecting Routes](https://authjs.dev/getting-started/session-management/protecting) - Auth.js route protection patterns

### Tertiary (LOW confidence - unverified patterns)
- [GitHub Discussion - Redirect User Back After Authentication](https://github.com/vercel/next.js/discussions/13249) - Community solutions for post-login redirects
- [GitHub Discussion - Eliminate Dead Links](https://github.com/vercel/next.js/discussions/23439) - Type-safe routing approaches

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Next.js documentation and established Zustand patterns
- Architecture patterns: HIGH - Official Next.js docs and verified with current project structure
- Pitfalls: HIGH - Identified from official docs, community issues, and current codebase analysis
- Token storage strategy: MEDIUM - Trade-offs between localStorage and cookies require project-specific decision
- Middleware validation depth: MEDIUM - Performance vs. security trade-off, no single "correct" answer

**Research date:** 2026-02-07
**Valid until:** 2026-04-07 (60 days - Next.js navigation is stable, but best practices evolve)

**Current project context:**
- Next.js 16.1.4 with App Router
- JWT authentication via Spring Boot backend
- Zustand 5.0.10 with persist middleware (localStorage)
- No middleware currently implemented
- Tokens stored in localStorage only (not accessible to middleware)
- Auth check in dashboard layout is commented out (lines 19-24)
- Logout clears state and localStorage but not persisted Zustand storage
