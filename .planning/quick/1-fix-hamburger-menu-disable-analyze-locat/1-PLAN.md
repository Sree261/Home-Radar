---
phase: quick
plan: 1
type: execute
wave: 1
depends_on: []
files_modified:
  - Home Radar FE/homeradar-ui/src/components/layout/Sidebar.tsx
  - Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/page.tsx
autonomous: true
must_haves:
  truths:
    - "Analyze Location sticky footer is fully hidden behind sidebar overlay when menu is open"
    - "Sidebar shows actual user name or generic 'User', never 'Alex Morgan'"
    - "Sidebar shows actual user email or empty string, never 'alex.m@example.com'"
    - "User avatar+name area navigates to /profile when clicked"
    - "Separate Profile nav link is removed (no duplicate)"
    - "Logout button shows text label 'Log out' and is clearly visible"
  artifacts:
    - path: "Home Radar FE/homeradar-ui/src/components/layout/Sidebar.tsx"
      provides: "Consolidated profile/logout sidebar footer"
    - path: "Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/page.tsx"
      provides: "Mobile sticky footer that stays behind sidebar"
  key_links:
    - from: "Sidebar.tsx user info area"
      to: "/profile route"
      via: "Link component wrapping avatar+name"
      pattern: "Link.*href.*profile"
---

<objective>
Fix four hamburger menu issues: (1) Analyze Location button bleeds through sidebar overlay, (2) hardcoded "Alex Morgan" fallback, (3) duplicate Profile link vs user info section, (4) logout button too small/unlabeled.

Purpose: Polish the mobile sidebar so it fully covers underlying UI and shows real user data with clear navigation.
Output: Updated Sidebar.tsx and analyze/page.tsx
</objective>

<execution_context>
@/home/sreer/.claude/get-shit-done/workflows/execute-plan.md
@/home/sreer/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@Home Radar FE/homeradar-ui/src/components/layout/Sidebar.tsx
@Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/page.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fix sidebar z-index to cover Analyze Location footer</name>
  <files>Home Radar FE/homeradar-ui/src/components/layout/Sidebar.tsx</files>
  <action>
In Sidebar.tsx, raise the z-index values so the sidebar fully covers the z-50 sticky footer on the analyze page:

1. Line 37 area - Mobile Overlay: Change `z-40` to `z-[60]`
2. Line 44 area - Sidebar aside: Change `z-50` to `z-[70]`

This is the simplest fix. The analyze page footer stays at z-50 and the sidebar overlay+panel now sit above it. No cross-component state passing needed.
  </action>
  <verify>Inspect the rendered classes in browser devtools: overlay should have z-[60], sidebar panel should have z-[70]. The Analyze Location button at z-50 should be fully covered when sidebar is open.</verify>
  <done>Sidebar overlay and panel z-index values are higher than the analyze page sticky footer (z-50), ensuring full coverage.</done>
</task>

<task type="auto">
  <name>Task 2: Remove hardcoded fallbacks, consolidate profile link, improve logout button</name>
  <files>Home Radar FE/homeradar-ui/src/components/layout/Sidebar.tsx</files>
  <action>
Three changes in the sidebar footer section:

**A. Remove hardcoded fallbacks (lines 127, 131):**
- Change `user?.name || "Alex Morgan"` to `user?.name || "User"`
- Change `user?.email || "alex.m@example.com"` to `user?.email || ""`

**B. Remove separate Profile link, make user info area clickable:**
- Delete the entire Profile Link block (lines 109-116, the Link to /profile with person icon)
- Wrap the user avatar + name/email div (currently lines 119-134, the div with `bg-[#1c2a36]/50`) in a `Link` component pointing to `/profile` with `onClick={onClose}`. The Link should wrap only the avatar and text (not the logout button). Structure the footer like this:

```tsx
<div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#1c2a36]/50">
  <Link
    href="/profile"
    onClick={onClose}
    className="flex items-center gap-3 flex-1 overflow-hidden rounded-md hover:bg-[#233648]/50 -m-1 p-1 transition-colors"
  >
    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#137fec] to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
      {_hasHydrated ? user?.name?.charAt(0).toUpperCase() || "U" : "U"}
    </div>
    <div className="flex flex-col overflow-hidden flex-1">
      <span className="text-sm font-medium leading-tight text-white truncate">
        {_hasHydrated ? user?.name || "User" : "User"}
      </span>
      {(_hasHydrated ? user?.email : null) && (
        <span className="text-xs text-[#92adc9] truncate">
          {user?.email}
        </span>
      )}
    </div>
  </Link>
  {/* Logout button - see part C */}
</div>
```

Note: Only show the email span if email actually exists (conditional render). This avoids an empty line when no email.

**C. Make logout button more prominent:**
Replace the current icon-only logout button with a wider button that includes a text label:

```tsx
<button
  onClick={() => {
    logout();
    router.push('/');
  }}
  className="flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg hover:bg-red-500/10 text-[#92adc9] hover:text-red-400 transition-colors flex-shrink-0"
  title="Log out"
>
  <span className="material-symbols-outlined text-lg">logout</span>
  <span className="text-xs font-medium">Log out</span>
</button>
```

The button uses red hover state to clearly indicate destructive action, includes "Log out" text label, and has proper 44px min-height touch target.
  </action>
  <verify>
1. Open sidebar on mobile - user info should show actual logged-in user name (or "User" if not set), not "Alex Morgan"
2. No "alex.m@example.com" visible when email is not set
3. No separate "Profile" nav link in sidebar footer
4. Clicking avatar/name area navigates to /profile
5. Logout button shows "Log out" text next to icon
6. Run: `cd "Home Radar FE/homeradar-ui" && npx next lint` - no lint errors in Sidebar.tsx
  </verify>
  <done>Sidebar footer shows real user data with "User" fallback, avatar+name links to profile, logout button has visible "Log out" label with red hover state, no duplicate Profile link.</done>
</task>

</tasks>

<verification>
1. Open app on mobile viewport (375px width)
2. Navigate to /analyze, confirm sticky "Analyze Location" button visible at bottom
3. Open hamburger menu - sidebar overlay and panel should fully cover the Analyze Location button
4. Sidebar footer: no "Alex Morgan", no "alex.m@example.com"
5. Click user avatar/name area - navigates to /profile
6. Logout button clearly shows "Log out" text
7. Click logout - redirects to home page
</verification>

<success_criteria>
- Sidebar overlay (z-[60]) and panel (z-[70]) fully cover z-50 sticky footer
- No hardcoded "Alex Morgan" or "alex.m@example.com" in codebase
- Single profile entry point via clickable user info (no duplicate Profile link)
- Logout button has text label "Log out" with red hover state
- All interactive elements maintain 44px minimum touch targets
</success_criteria>

<output>
After completion, create `.planning/quick/1-fix-hamburger-menu-disable-analyze-locat/1-SUMMARY.md`
</output>
