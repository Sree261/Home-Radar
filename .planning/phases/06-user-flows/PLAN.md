---
phase: 6
name: User Flows
goal: Users can navigate the entire application without hitting dead ends, broken redirects, or unprotected routes
status: planned
created: 2026-02-07
---

# Phase 6: User Flows

## Objective

Ensure all critical user flows work correctly:
- Back navigation returns to the correct previous page
- Login redirects to intended destination after authentication
- Protected routes redirect unauthenticated users to login
- Logout clears session completely and redirects to landing page
- All navigation links lead to working destinations

## Context

From `06-RESEARCH.md`:
- Tokens stored in localStorage only (middleware cannot access them)
- Dashboard layout auth check is commented out (lines 19-24)
- Login page doesn't read or use `redirect` query parameter
- Logout in `authStore.ts` and `authApi.logout()` clears localStorage tokens but doesn't call `persist.clearStorage()`
- Sidebar logout button doesn't navigate after logout

## Tasks

<task id="1" type="auto">
<name>Create Route Constants Module</name>
<files>src/lib/routes.ts [NEW]</files>
<action>
Create a centralized route constants module for type-safe navigation:

```typescript
// src/lib/routes.ts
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

export const PROTECTED_ROUTES: RoutePath[] = [
  ROUTES.ANALYZE,
  ROUTES.HISTORY,
  ROUTES.PROFILE,
];

export const PUBLIC_ROUTES: RoutePath[] = [
  ROUTES.LANDING,
  ROUTES.LOGIN,
  ROUTES.REGISTER,
];

export function isProtectedRoute(path: string): boolean {
  return PROTECTED_ROUTES.some(route => path.startsWith(route));
}
```
</action>
<verify>
- File exists at `src/lib/routes.ts`
- TypeScript compilation succeeds: `npx tsc --noEmit`
</verify>
<done>Route constants module created with type-safe route definitions</done>
</task>

<task id="2" type="auto">
<name>Enhance Logout to Clear All Session Data</name>
<files>src/stores/authStore.ts</files>
<action>
Update the `logout` function in `authStore.ts` to:
1. Call `authApi.logout()` (clears localStorage tokens)
2. Reset store state
3. Call `useAuthStore.persist.clearStorage()` to clear persisted Zustand data

**Before (current):**
```typescript
logout: () => {
  authApi.logout();
  set({
    user: null,
    token: null,
    isAuthenticated: false,
    error: null,
  });
},
```

**After:**
```typescript
logout: () => {
  // 1. Clear API-managed tokens from localStorage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  // 2. Reset store state
  set({
    user: null,
    token: null,
    isAuthenticated: false,
    error: null,
  });

  // 3. Clear Zustand persisted storage to prevent stale rehydration
  useAuthStore.persist.clearStorage();
},
```

Note: Direct localStorage calls instead of authApi.logout() to avoid circular dependency since authApi is imported at top of file.
</action>
<verify>
- TypeScript compilation succeeds: `npx tsc --noEmit`
- Manual test: After logout, `localStorage.getItem('homeradar-auth')` returns null
</verify>
<done>Logout clears all session artifacts including Zustand persisted storage</done>
</task>

<task id="3" type="auto">
<name>Add Post-Logout Navigation to Sidebar</name>
<files>src/components/layout/Sidebar.tsx</files>
<action>
Update the Sidebar logout button handler to navigate to landing page after logout:

1. Import `useRouter` from `next/navigation`
2. Add router constant inside Sidebar component
3. Update the logout button onClick to call logout then router.push('/')

**Changes:**
```typescript
// Add import
import { useRouter } from 'next/navigation';

// Inside Sidebar component
const router = useRouter();

// Update logout button onClick
onClick={() => {
  logout();
  router.push('/');
}}
```
</action>
<verify>
- TypeScript compilation succeeds
- Manual test: Click logout button → redirects to landing page
</verify>
<done>Logout button navigates to landing page after clearing session</done>
</task>

<task id="4" type="auto">
<name>Enable Auth Protection in Dashboard Layout</name>
<files>src/app/(dashboard)/layout.tsx</files>
<action>
Uncomment and enhance the auth check in dashboard layout's useEffect:

**Before (current):**
```typescript
useEffect(() => {
  // For development, skip auth check
  // In production, uncomment the redirect
  // if (!isAuthenticated) {
  //   router.push("/login");
  // }
}, [isAuthenticated, router]);
```

**After:**
```typescript
useEffect(() => {
  if (!isAuthenticated) {
    // Preserve current path for post-login redirect
    const currentPath = window.location.pathname;
    const redirectUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;
    router.replace(redirectUrl);
  }
}, [isAuthenticated, router]);
```

Using `router.replace` instead of `router.push` so the protected route isn't in browser history.
</action>
<verify>
- TypeScript compilation succeeds
- Manual test: Visit `/analyze` while logged out → redirects to `/login?redirect=%2Fanalyze`
</verify>
<done>Protected routes redirect unauthenticated users to login with redirect parameter</done>
</task>

<task id="5" type="auto">
<name>Handle Post-Login Redirect in Login Page</name>
<files>src/app/(auth)/login/page.tsx</files>
<action>
Update login page to read `redirect` query parameter and use it after successful login:

1. Import `useSearchParams` from `next/navigation`
2. Get searchParams in component
3. Extract and validate redirect parameter
4. Use validated redirect or default to `/analyze`

**Changes to handleSubmit:**
```typescript
// Add import
import { useSearchParams } from 'next/navigation';

// Inside component
const searchParams = useSearchParams();

// In handleSubmit, after successful login:
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    await login(email, password);
    
    // Get and validate redirect parameter
    const rawRedirect = searchParams.get('redirect');
    // Only accept internal paths (starting with /) to prevent open redirects
    const redirect = rawRedirect && rawRedirect.startsWith('/') && rawRedirect.length < 200
      ? rawRedirect
      : '/analyze';
    
    router.push(redirect);
  } catch {
    // Error is handled by the store
  }
};
```
</action>
<verify>
- TypeScript compilation succeeds
- Manual test: Navigate to `/login?redirect=/history` → login → redirects to `/history`
- Manual test: Navigate to `/login` directly → login → redirects to `/analyze`
</verify>
<done>Login page redirects to intended destination after successful authentication</done>
</task>

<task id="6" type="auto">
<name>Add Redirect to Register Page</name>
<files>src/app/(auth)/register/page.tsx</files>
<action>
Apply the same redirect parameter handling to register page:

1. Import `useSearchParams` from `next/navigation`
2. Get searchParams in component
3. Extract and validate redirect parameter
4. Use validated redirect or default to `/analyze`

Same pattern as login page.
</action>
<verify>
- TypeScript compilation succeeds
- Manual test: Navigate to `/register?redirect=/profile` → register → redirects to `/profile`
</verify>
<done>Register page redirects to intended destination after successful registration</done>
</task>

<task id="7" type="auto">
<name>Preserve Redirect on Login/Register Navigation</name>
<files>src/app/(auth)/login/page.tsx, src/app/(auth)/register/page.tsx</files>
<action>
Update the "Sign up for free" link on login page and "Sign in" link on register page to preserve the redirect parameter:

**Login page - update register link:**
```typescript
// Before
<Link href="/register" ...>Sign up for free</Link>

// After - preserve redirect param if present
const redirectParam = searchParams.get('redirect');
const registerHref = redirectParam 
  ? `/register?redirect=${encodeURIComponent(redirectParam)}`
  : '/register';

<Link href={registerHref} ...>Sign up for free</Link>
```

**Register page - same pattern for login link:**
```typescript
const redirectParam = searchParams.get('redirect');
const loginHref = redirectParam 
  ? `/login?redirect=${encodeURIComponent(redirectParam)}`
  : '/login';

<Link href={loginHref} ...>Sign in</Link>
```
</action>
<verify>
- Manual test: `/login?redirect=/history` → click "Sign up" → URL is `/register?redirect=%2Fhistory`
</verify>
<done>Redirect parameter preserved when switching between login and register pages</done>
</task>

<task id="8" type="checkpoint">
<name>Verify All FLOW Requirements</name>
<files>none</files>
<action>
Pause for manual verification of all user flow requirements:

**FLOW-01 - Back navigation:**
- Navigate: Landing → Login → Dashboard → History
- Click browser back button from History → returns to Dashboard
- Click browser back button again → returns to Login (bypassed due to logged in)
- This is expected behavior with client-side auth

**FLOW-02 - Post-login redirect:**
- Log out first
- Visit `/analyze` directly while logged out
- Auto-redirected to `/login?redirect=%2Fanalyze`
- Log in → redirected to `/analyze` (not default)

**FLOW-03 - Auth-protected routes:**
- Log out completely (clear localStorage manually if needed)
- Visit `/analyze`, `/history`, `/profile` while logged out
- Each redirects to login with appropriate redirect param

**FLOW-04 - Logout clears session:**
- Log in
- Click logout button
- Verify redirect to landing page
- Open DevTools → Application → Local Storage → homeradar-auth should be empty/missing
- Try to visit `/analyze` → should redirect to login (not show cached data)

**FLOW-05 - Navigation links:**
- All sidebar links work: Search (/analyze), Saved Properties (/history), Profile (/profile)
- Landing page links work: "Start Analyzing" (/login), Login (/login), Register (/register)
- Login page links work: "Forgot password" (currently dead link - out of scope), "Sign up" (/register)
- Register page links work: "Sign in" (/login)
</action>
<verify>
All 5 FLOW requirements pass manual testing
</verify>
<done>All user flow requirements verified</done>
</task>

## Verification Criteria

After all tasks complete, verify:
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] DevServer (`npm run dev`) starts without errors
- [ ] Protected routes redirect to login when unauthenticated (FLOW-03)
- [ ] Login correctly redirects to intended page after auth (FLOW-02)
- [ ] Logout clears all session data and redirects to landing (FLOW-04)
- [ ] All navigation links work without 404s (FLOW-05)
- [ ] Browser back button works correctly (FLOW-01)
