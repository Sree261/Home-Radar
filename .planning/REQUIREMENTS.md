# Requirements: Home Radar v1.2

**Defined:** 2026-02-05
**Core Value:** Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.

## v1.2 Requirements

Requirements for Responsive Design & Polish milestone.

### Responsive Layout

- [x] **RESP-01**: Dashboard layout adapts from sidebar navigation (desktop) to mobile-friendly navigation (mobile)
- [x] **RESP-02**: Navbar adapts to mobile viewport with accessible menu/controls
- [x] **RESP-03**: All typography, spacing, and touch targets scale appropriately for mobile devices
- [x] **RESP-04**: Hamburger icon positioned on left side on all dashboard pages (except landing page)
- [x] **RESP-05**: Analyze page hamburger menu excludes "Analyze Location" button
- [x] **RESP-06**: Landing page navbar text/button spacing correct at 320px viewport (iPhone SE)
- [x] **RESP-07**: Map zoom (+/-) buttons do not overlap search bar at iPhone SE viewport (320px)

### Amenity Selection UX

- [x] **UX-01**: Auto-scroll to Active Amenities section when a preset is selected
- [x] **UX-02**: Search and Browse buttons remain sticky/visible when scrolling through amenity selection area

### Page Responsiveness

- [x] **PAGE-01**: Landing page displays correctly on mobile and desktop viewports
- [x] **PAGE-02**: Login page form and layout work on mobile and desktop
- [x] **PAGE-03**: Register page form and layout work on mobile and desktop
- [x] **PAGE-04**: Dashboard home page displays correctly on mobile and desktop
- [x] **PAGE-05**: Analyze page configuration step (location picker, preset bundles, category browser, preference cards) works on mobile and desktop
- [x] **PAGE-06**: Analyze page results step (map + results panel/sheet) works on mobile and desktop without content being cut off or overlapping
- [x] **PAGE-07**: History/saved properties page displays correctly on mobile and desktop

### Results Map

- [x] **MAP-01**: Results map is properly centered on the analyzed property location on mobile
- [x] **MAP-02**: Results map zoom level is appropriate for mobile viewport (shows relevant amenities without being too zoomed out)
- [x] **MAP-03**: Map container sizes correctly on mobile without overflow or collapse
- [x] **MAP-04**: Analysis results page map is correctly positioned without layout issues on all viewports
- [x] **MAP-05**: Map automatically zooms to and centers on user's analyzed property location on results load

### User Profile

- [x] **PROF-01**: User profile buttons trigger their intended actions (edit, save, etc.)
- [x] **PROF-02**: User profile displays current user data from backend

### User Flows

- [x] **FLOW-01**: Back navigation returns user to the correct previous page throughout the app
- [x] **FLOW-02**: Login flow redirects user to intended destination after successful login
- [x] **FLOW-03**: Auth-protected routes redirect unauthenticated users to login page
- [x] **FLOW-04**: Logout clears session and redirects to landing/login page
- [x] **FLOW-05**: Navigation between all pages (landing, login, register, dashboard, analyze, history) works without dead links

### OAuth

- [x] **OAUTH-01**: User can log in with Google OAuth and access the app
- [x] **OAUTH-02**: OAuth login creates or links user account in backend

## Future Requirements

Deferred to later milestones.

### Additional OAuth Providers

- **OAUTH-03**: User can log in with Apple OAuth
- **OAUTH-04**: User can log in with GitHub OAuth

### Mobile Native

- **MOBL-01**: Progressive Web App (PWA) support for mobile install

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| New analysis features | This milestone is polish, not new functionality |
| Offline support | Requires service workers and caching strategy, defer |
| Mobile-specific gestures (swipe nav, etc.) | Standard responsive is sufficient for now |
| Tablet-specific layouts | Mobile + desktop breakpoints cover tablets adequately |
| Automated responsive testing (Playwright/Cypress) | Manual verification sufficient for this milestone |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| RESP-01 | Phase 1: Responsive Shell | Complete |
| RESP-02 | Phase 1: Responsive Shell | Complete |
| RESP-03 | Phase 1: Responsive Shell | Complete |
| PAGE-01 | Phase 2: Auth & Public Pages | Complete |
| PAGE-02 | Phase 2: Auth & Public Pages | Complete |
| PAGE-03 | Phase 2: Auth & Public Pages | Complete |
| PAGE-04 | Phase 3: Dashboard & History Pages | Complete |
| PAGE-05 | Phase 4: Analyze Page & Results Map | Complete |
| PAGE-06 | Phase 4: Analyze Page & Results Map | Complete |
| PAGE-07 | Phase 3: Dashboard & History Pages | Complete |
| MAP-01 | Phase 4: Analyze Page & Results Map | Complete |
| MAP-02 | Phase 4: Analyze Page & Results Map | Complete |
| MAP-03 | Phase 4: Analyze Page & Results Map | Complete |
| PROF-01 | Phase 5: User Profile | Complete |
| PROF-02 | Phase 5: User Profile | Complete |
| FLOW-01 | Phase 6: User Flows | Complete |
| FLOW-02 | Phase 6: User Flows | Complete |
| FLOW-03 | Phase 6: User Flows | Complete |
| FLOW-04 | Phase 6: User Flows | Complete |
| FLOW-05 | Phase 6: User Flows | Complete |
| RESP-04 | Phase 8: UI Polish & Hamburger Refinements | Complete |
| RESP-05 | Phase 8: UI Polish & Hamburger Refinements | Complete |
| RESP-06 | Phase 8: UI Polish & Hamburger Refinements | Complete |
| OAUTH-01 | Phase 7: Google OAuth | Complete |
| OAUTH-02 | Phase 7: Google OAuth | Complete |
| RESP-07 | Phase 9: Analyze Page Responsive & UX Polish | Complete |
| UX-01 | Phase 9: Analyze Page Responsive & UX Polish | Complete |
| UX-02 | Phase 9: Analyze Page Responsive & UX Polish | Complete |
| MAP-04 | Phase 10: Analysis Results Page Responsive & Map Focus | Complete |
| MAP-05 | Phase 10: Analysis Results Page Responsive & Map Focus | Complete |

**Coverage:**
- v1.2 requirements: 30 total
- Mapped to phases: 30
- Unmapped: 0

---
*Requirements defined: 2026-02-05*
*Last updated: 2026-02-08 after Phase 10 added*

