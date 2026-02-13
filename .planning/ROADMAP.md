# Roadmap: Home Radar

## Milestones

- v1.0 MVP -- shipped (prior to GSD tracking)
- v1.1 Analyze Page Overhaul -- shipped (5 phases)
- **v1.2 Responsive Design & Polish** -- Phases 1-7 (current)

## Phases

<details>
<summary>v1.1 Analyze Page Overhaul (Phases 1-5) -- SHIPPED</summary>

### Phase 1: Results Page Quick Wins
**Goal**: Results page has polished UX with consistent icons, better map markers, and cleaner layout
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md -- Create shared amenity configuration (icons + 27 unique colors)
- [x] 01-02-PLAN.md -- Integrate shared config, remove buttons/badge, update property marker

### Phase 2: Backend - Config & Google Maps
**Goal**: Backend provides endpoints to persist user configurations and return Google Maps URLs
**Plans**: 2 plans

Plans:
- [x] 02-01-PLAN.md -- Add Google Maps URL to analysis API response
- [x] 02-02-PLAN.md -- Add secure batch save/get endpoints for user preferences

### Phase 3: Frontend - Config Persistence & Travel Times
**Goal**: Users see their configurations auto-save and restore, plus enhanced place information
**Plans**: 1 plan

Plans:
- [x] 03-01-PLAN.md -- Config persistence and travel times

### Phase 4: Amenity Discovery UX
**Goal**: Users can quickly configure amenities using presets, browse all 27 amenities by category
**Plans**: 1 plan

Plans:
- [x] 04-01-PLAN.md -- Presets, category browser, review filters

### Phase 5: Save Property
**Goal**: Users can save full analysis snapshots and view them later
**Plans**: 1 plan

Plans:
- [x] 05-PLAN.md -- Full save functionality

</details>

### v1.2 Responsive Design & Polish (Current)

**Milestone Goal:** Make Home Radar work well on mobile and desktop viewports, fix broken user flows and non-functional profile page, and add Google OAuth -- all without degrading the existing desktop experience.

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Responsive Shell** - Dashboard layout and navigation adapt to mobile viewports
- [x] **Phase 2: Auth & Public Pages** - Landing, login, and register pages work on mobile and desktop
- [x] **Phase 3: Dashboard & History Pages** - Dashboard home and saved properties pages work on mobile and desktop
- [x] **Phase 4: Analyze Page & Results Map** - Full analyze workflow and map behavior correct on mobile and desktop
- [x] **Phase 5: User Profile** - Profile page displays data and buttons trigger intended actions
- [x] **Phase 6: User Flows** - Navigation, redirects, and auth guards work correctly across the app
- [x] **Phase 7: Google OAuth** - Users can sign in with Google as alternative to email/password
- [ ] **Phase 8: UI Polish & Hamburger Refinements** - Hamburger icon position, menu cleanup, and landing navbar spacing
- [x] **Phase 9: Analyze Page Responsive & UX Polish** - Map zoom button overlap fix, amenity selection auto-scroll, sticky search/browse buttons
- [x] **Phase 10: Analysis Results Page Responsive & Map Focus** - Fix map placement issues on results page and ensure map zooms to user's analyzed location
- [x] **Phase 11: Analyze Results Page UX Improvements** - Fix data accuracy, amenity clarity, map-panel cross-interaction, and mobile drag gestures

## Phase Details

### Phase 1: Responsive Shell
**Goal**: The application shell (sidebar, navbar, layout wrapper) adapts seamlessly between desktop and mobile viewports so all pages render within a usable layout on any screen size
**Depends on**: Nothing (foundation for all other phases)
**Requirements**: RESP-01, RESP-02, RESP-03
**Success Criteria** (what must be TRUE):
  1. On desktop (>=1024px), the dashboard shows sidebar navigation as it does today with no regression
  2. On mobile (<768px), the dashboard uses a mobile-friendly navigation pattern (bottom nav, hamburger, or slide-out) instead of the full sidebar
  3. The navbar displays correctly on mobile with accessible controls that do not overflow or overlap content
  4. All interactive elements throughout the app meet minimum touch target sizes (44x44px) on mobile
  5. Typography and spacing scale appropriately across viewports without text overflow or cramped layouts
**Plans**: 3 plans

Plans:
- [x] 01-01-PLAN.md -- CSS foundation: fluid typography, dvh viewport utility, touch-target utility
- [x] 01-02-PLAN.md -- Dashboard layout + Sidebar: dvh height, accessible mobile header, sidebar touch targets
- [x] 01-03-PLAN.md -- Navbar: responsive layout, mobile dropdown touch targets, auth button sizing

### Phase 2: Auth & Public Pages
**Goal**: Users on any device can reach the app, understand what it does, and create an account or log in without layout breakage
**Depends on**: Phase 1 (navbar adaptation)
**Requirements**: PAGE-01, PAGE-02, PAGE-03
**Success Criteria** (what must be TRUE):
  1. Landing page content, images, and CTAs display correctly on mobile (320px-767px) and desktop (1024px+) without horizontal scrolling
  2. Login form fields, labels, and submit button are usable on mobile without zooming or misalignment
  3. Register form fields, labels, and submit button are usable on mobile without zooming or misalignment
  4. Navigation from landing page to login/register and back works on both viewport sizes
**Plans**: 2 plans

Plans:
- [x] 02-01-PLAN.md -- Landing page responsive: touch targets, optimized hero image, mobile CTA stacking
- [x] 02-02-PLAN.md -- Login + Register pages responsive: touch targets, mobile form layout, autocomplete

### Phase 3: Dashboard & History Pages
**Goal**: Users on any device can see their dashboard home and browse saved property history without layout issues
**Depends on**: Phase 1 (responsive shell must be in place)
**Requirements**: PAGE-04, PAGE-07
**Success Criteria** (what must be TRUE):
  1. Dashboard home page content displays correctly on mobile and desktop without overflow or content being cut off
  2. History/saved properties page displays property cards or list items in a usable layout on mobile (stacked/single-column) and desktop (grid/multi-column)
  3. Users can tap/click into a saved property from the history page on mobile without dead zones or misaligned targets
**Plans**: 2 plans

Plans:
- [x] 03-01-PLAN.md — History page header and search/filter bar responsive + dashboard home page verification
- [x] 03-02-PLAN.md — History page property cards, touch-accessible delete, and enhanced empty state

### Phase 4: Analyze Page & Results Map
**Goal**: Users can complete the full analysis workflow on mobile -- configure preferences, run analysis, view scored results on the map -- without content being cut off, overlapping, or the map misbehaving
**Depends on**: Phase 1 (responsive shell), Phase 3 (dashboard navigation context)
**Requirements**: PAGE-05, PAGE-06, MAP-01, MAP-02, MAP-03
**Success Criteria** (what must be TRUE):
  1. Analyze configuration step (LocationPicker, PresetBundles, CategoryBrowser, preference cards) is usable on mobile with proper stacking and no horizontal overflow
  2. Analyze results step displays the map and results panel/sheet without content overlapping or being cut off on mobile
  3. Results map is centered on the analyzed property location on mobile (not offset or showing empty space)
  4. Results map zoom level on mobile shows the property and relevant nearby amenities without being excessively zoomed out
  5. Map container sizes correctly on mobile -- no overflow causing horizontal scroll, no collapse to zero height
**Plans**: 2 plans

Plans:
- [x] 04-01-PLAN.md — Configuration step responsive: touch targets, sticky footer padding, sub-component fixes
- [x] 04-02-PLAN.md — Results mode responsive: map overlay, bottom sheet, results panel, loading screen

### Phase 5: User Profile
**Goal**: Users can view their profile information and take actions (edit, save, etc.) with buttons that actually work
**Depends on**: Phase 1 (responsive shell for layout)
**Requirements**: PROF-01, PROF-02
**Success Criteria** (what must be TRUE):
  1. User profile page displays the current user's data (name, email, account info) fetched from the backend
  2. Profile action buttons (edit, save, cancel, etc.) trigger their intended actions and provide user feedback (loading states, success/error messages)
  3. Profile page layout works on both mobile and desktop viewports
**Plans**: 2 plans

Plans:
- [x] 05-01-PLAN.md — Backend /api/users/me endpoints + frontend API client + Zod validation schema
- [x] 05-02-PLAN.md — Profile page UI with read-only view, edit form, and sidebar navigation

### Phase 6: User Flows
**Goal**: Users can navigate the entire application without hitting dead ends, broken redirects, or unprotected routes
**Depends on**: Phases 1-5 (all pages must be individually working before verifying cross-page flows)
**Requirements**: FLOW-01, FLOW-02, FLOW-03, FLOW-04, FLOW-05
**Success Criteria** (what must be TRUE):
  1. Browser back button returns user to the correct previous page from every page in the app (no redirect loops, no unexpected destinations)
  2. After successful login, user is redirected to the page they originally tried to access (or dashboard if they navigated directly to login)
  3. Visiting any dashboard route while unauthenticated redirects to the login page
  4. Logging out clears the session and redirects to the landing or login page (user cannot access protected routes after logout without re-authenticating)
  5. Every navigation link in sidebar, navbar, and page content leads to a working destination (no 404s, no dead links)
**Plans**: 1 plan (8 tasks)

Plans:
- [ ] 06-PLAN.md — Route constants, logout enhancement, auth protection, redirect handling, verification

### Phase 7: Google OAuth
**Goal**: Users can sign in with their Google account as an alternative to email/password, with the account properly created or linked in the backend
**Depends on**: Phase 6 (auth flows must be solid before adding another auth method)
**Requirements**: OAUTH-01, OAUTH-02
**Success Criteria** (what must be TRUE):
  1. A "Sign in with Google" button is visible on the login page (and optionally register page)
  2. Clicking the Google sign-in button initiates the OAuth flow, user authenticates with Google, and is redirected back into the app fully logged in
  3. First-time Google OAuth users have an account automatically created in the backend linked to their Google identity
  4. Returning Google OAuth users are recognized and logged into their existing account without creating duplicates
**Plans**: TBD

Plans:
- [x] 07-01: Google OAuth Backend Integration
- [x] 07-02: Google OAuth Frontend Integration

### Phase 8: UI Polish & Hamburger Refinements
**Goal**: Refine hamburger menu positioning and landing page navbar responsiveness for consistent mobile UX
**Depends on**: Phase 1 (Responsive Shell), Phase 2 (Landing page)
**Requirements**: RESP-04, RESP-05, RESP-06
**Success Criteria** (what must be TRUE):
  1. Hamburger icon is positioned on the left side of the screen on all dashboard pages (analyze, history, profile)
  2. Hamburger icon remains on the right side on the landing page only
  3. "Analyze Location" button is not visible in the hamburger menu when on the analyze page
  4. Landing page navbar displays "Home Radar" text and login button with adequate spacing at 320px viewport (iPhone SE)
  5. "Home Radar" text is fully visible without letter masking at minimum viewport width
**Plans**: 1 plan (4 tasks)

Plans:
- [ ] 08-01-PLAN.md — Hamburger left positioning, sidebar link filtering, landing navbar spacing

### Phase 9: Analyze Page Responsive & UX Polish
**Goal**: Fix responsive issues on the analyze page at iPhone SE viewport and improve UX for amenity selection flow
**Depends on**: Phase 8 (UI Polish & Hamburger Refinements)
**Requirements**: RESP-07, UX-01, UX-02
**Success Criteria** (what must be TRUE):
  1. Map zoom (+/-) buttons do not overlap the search bar at iPhone SE viewport (320px)
  2. When a user selects a preset, the view auto-scrolls to the Active Amenities section
  3. Search and Browse buttons remain visible (sticky) when scrolling through amenity selection, preventing the need to scroll back up
**Plans**: 1 plan

Plans:
- [x] 09-01-PLAN.md — Zoom button repositioning, sticky discovery tabs, preset auto-scroll

### Phase 10: Analysis Results Page Responsive & Map Focus
**Goal**: Ensure the analysis results page is fully responsive with correct map placement, and the map automatically zooms/centers on the user's analyzed property location
**Depends on**: Phase 9 (Analyze Page Responsive & UX Polish)
**Requirements**: MAP-04, MAP-05
**Success Criteria** (what must be TRUE):
  1. Analysis results page map is correctly positioned without layout issues on all viewports (320px to desktop)
  2. Map automatically zooms to and centers on the user's analyzed property location when results load
  3. Map placement remains stable when filtering amenities or interacting with the results panel
  4. No horizontal scrolling or content overflow on the analysis results page at any viewport width
**Plans**: 1 plan

Plans:
- [x] 10-01-PLAN.md — ResultsMap auto-fit-bounds and results page responsive layout fixes

### Phase 11: Analyze Results Page UX Improvements
**Goal:** Improve the analysis results page UX with accurate data display, better amenity clarity, map-panel cross-interaction, and mobile swipe gestures
**Depends on:** Phase 10
**Success Criteria** (what must be TRUE):
  1. Score description dynamically reflects actual score (not always "aligns strongly")
  2. Expanded amenity details show real data, not hardcoded driving times
  3. All amenity categories appear as filter pills (no artificial limit)
  4. Category name is the primary identifier in each breakdown item
  5. Clicking a place in the panel highlights its marker on the map
  6. Clicking a map marker scrolls the panel to that category
  7. Mobile bottom sheet supports touch drag gestures
**Plans:** 2 plans

Plans:
- [x] 11-01-PLAN.md — Fix data accuracy, amenity clarity, filter pills, and mobile drag gesture
- [x] 11-02-PLAN.md — Map-panel cross-interaction (bidirectional highlight and scroll)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11

> [!NOTE]
> Phase 8 executes before Phase 7 (Google OAuth) as it addresses UI polish items.

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Responsive Shell | v1.2 | 3/3 | Complete | 2026-02-05 |
| 2. Auth & Public Pages | v1.2 | 2/2 | Complete | 2026-02-07 |
| 3. Dashboard & History Pages | v1.2 | 2/2 | Complete | 2026-02-07 |
| 4. Analyze Page & Results Map | v1.2 | 2/2 | Complete | 2026-02-07 |
| 5. User Profile | v1.2 | 2/2 | Complete | 2026-02-07 |
| 6. User Flows | v1.2 | 8/8 | Complete | 2026-02-09 |
| 8. UI Polish & Hamburger Refinements | v1.2 | 1/1 | Complete | 2026-02-08 |
| 9. Analyze Page Responsive & UX Polish | v1.2 | 1/1 | Complete | 2026-02-07 |
| 10. Analysis Results Page Responsive & Map Focus | v1.2 | 1/1 | Complete | 2026-02-08 |
| 11. Analyze Results Page UX Improvements | v1.2 | 2/2 | Complete | 2026-02-09 |
| 7. Google OAuth | v1.2 | 2/2 | Complete | 2026-02-12 |

---
*Roadmap created: 2026-02-05 (v1.2)*
*Last updated: 2026-02-09*
