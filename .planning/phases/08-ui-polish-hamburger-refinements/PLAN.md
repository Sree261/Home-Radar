---
phase: 8
name: UI Polish & Hamburger Refinements
goal: Refine hamburger menu positioning and landing page navbar responsiveness for consistent mobile UX
status: planned
created: 2026-02-08
---

# Phase 8: UI Polish & Hamburger Refinements

## Objective
Improve mobile navigation UX by moving the hamburger icon to the left side on dashboard pages, hiding the "Analyze" link in the sidebar when already on the analyze page, and fixing text/button spacing on the landing page navbar at 320px viewport.

## Tasks

<task id="1" type="auto">
<name>Move Hamburger Icon to Left Side on Dashboard</name>
<files>src/app/(dashboard)/layout.tsx</files>
<action>
Modify the mobile header flex container to position the hamburger button on the left:

1. Open `src/app/(dashboard)/layout.tsx`
2. In the mobile header div (line 32), change the layout to:
   - Wrap hamburger button and logo link in a single flex container
   - Place hamburger button BEFORE the logo link
   - Adjust spacing with `gap-3` between hamburger and logo
3. The logo should still link to /analyze
4. Maintain 44px touch target on hamburger button
</action>
<verify>
1. Run dev server: `npm run dev` (already running)
2. Open browser to http://localhost:3000
3. Navigate to /analyze, /history, and /profile
4. Resize viewport to mobile size (<1024px)
5. Verify hamburger icon is on the LEFT side of the header
6. Verify logo "Home Radar" is to the right of hamburger
7. Verify hamburger button still opens the sidebar
</verify>
<done>Hamburger icon appears on left side of mobile header on all dashboard pages</done>
</task>

<task id="2" type="auto">
<name>Hide Analyze Link in Sidebar on Analyze Page</name>
<files>src/components/layout/Sidebar.tsx</files>
<action>
Filter out the "Search" (analyze) navigation item when user is on the analyze page:

1. Open `src/components/layout/Sidebar.tsx`
2. Inside the `Sidebar` component, filter `navItems` before rendering:
   ```tsx
   // Filter out the analyze link when on the analyze page
   const filteredNavItems = navItems.filter(item => {
     if (item.href === '/analyze' && pathname.startsWith('/analyze')) {
       return false;
     }
     return true;
   });
   ```
3. Replace `navItems.map()` on line 75 with `filteredNavItems.map()`
</action>
<verify>
1. Open browser to http://localhost:3000/analyze
2. Click hamburger to open sidebar
3. Verify "Search" link is NOT visible in the navigation
4. Navigate to /history
5. Open sidebar again
6. Verify "Search" link IS visible in the navigation
</verify>
<done>Analyze/Search link is hidden in sidebar when on the analyze page, visible on other pages</done>
</task>

<task id="3" type="auto">
<name>Fix Landing Page Navbar Spacing at 320px</name>
<files>src/components/layout/Navbar.tsx</files>
<action>
Ensure "Home Radar" text and login button are fully visible at 320px viewport:

1. Open `src/components/layout/Navbar.tsx`
2. Reduce logo gap from `gap-4` to `gap-2` on line 18:
   - Change `<Link href="/" className="flex items-center gap-4">` to `gap-2`
3. For auth buttons section (lines 83-96), add responsive adjustments:
   - Consider reducing horizontal padding on smaller viewports
   - Use `px-3 sm:px-4` pattern for Login button (line 86)
   - Use `px-4 sm:px-4` for Get Started button (line 92)
4. Ensure text "Home Radar" is `whitespace-nowrap` to prevent wrapping
</action>
<verify>
1. Open browser to http://localhost:3000 (landing page)
2. Open DevTools and set viewport to 320px width (iPhone SE)
3. Verify:
   - "Home Radar" text is fully visible (no letters cut off)
   - Login button is visible
   - "Get Started" button is visible (may be abbreviated if needed)
   - No horizontal scrollbar appears
</verify>
<done>Landing page navbar displays correctly at 320px viewport with all elements visible</done>
</task>

<task id="4" type="auto">
<name>Verify All Requirements</name>
<files>-</files>
<action>
Cross-reference implementation against requirements:

1. RESP-04: Hamburger on left (dashboard pages) — verify on /analyze, /history, /profile
2. RESP-05: Hide analyze link on analyze page — verify sidebar navigation
3. RESP-06: Landing navbar at 320px — verify text and buttons visible
</action>
<verify>
Manual browser testing at mobile viewport:
- Dashboard pages: hamburger on left ✓
- Analyze page sidebar: no "Search" link ✓
- Landing page at 320px: all text/buttons visible ✓
</verify>
<done>All three requirements (RESP-04, RESP-05, RESP-06) pass verification</done>
</task>

## Verification Criteria

After all tasks complete, verify:
- [ ] RESP-04: Hamburger icon positioned on left on all dashboard pages (mobile view)
- [ ] RESP-04: Hamburger remains on right for landing page (handled by separate Navbar component)
- [ ] RESP-05: "Search"/"Analyze" link hidden in sidebar on /analyze page
- [ ] RESP-06: "Home Radar" text fully visible at 320px on landing page
- [ ] RESP-06: Login and Get Started buttons visible at 320px
- [ ] No visual regressions on desktop layouts
