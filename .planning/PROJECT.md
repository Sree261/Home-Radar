# Home Radar

## What This Is

Home Radar is a location analysis tool that helps users evaluate addresses based on nearby amenities. Users configure which amenities matter to them (schools, gyms, grocery stores, etc.), set importance levels and distance preferences, and receive a match score for any location. The MVP backend and basic frontend exist — this milestone focuses on overhauling the UI to match polished wireframes.

## Core Value

**Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.**

If everything else fails, the core analysis flow must work: select location → configure preferences → get a meaningful score with clear breakdown.

## Requirements

### Validated

<!-- Shipped and confirmed working in MVP -->

- ✓ User can register and login with email/password — existing
- ✓ User can search and select a location on the map — existing
- ✓ User can add amenity categories from predefined list (27 Google Places types) — existing
- ✓ User can configure priority, max distance, min rating, min reviews per amenity — existing
- ✓ User can analyze a location and receive an overall match score — existing
- ✓ User can see score breakdown by category with closest place details — existing
- ✓ User can see amenities plotted on map with color-coded markers — existing
- ✓ Backend seeds 27 amenity categories mapped to Google Places API types — existing

### Active

<!-- Current scope: UI overhaul to match wireframes -->

**Pages:**
- [ ] Login page matches wireframe — split layout with building image left, form right
- [ ] Landing page matches wireframe — hero section, feature cards, pricing tiers (design only)
- [ ] Configuration/Search page matches wireframe — filters left, map right, amenity cards with Priority/Distance/Rating
- [ ] Loading screen matches wireframe — radar scanning animation with progress indicator
- [ ] Analysis Results page matches wireframe — circular match score, amenity breakdown with progress bars, filter pills, map
- [ ] Saved Properties page matches wireframe — card grid with score badges, filtering, "Analyze New Property" card

**Functional Fixes:**
- [ ] Remove Dashboard redirect — landing page only shown when logged out
- [ ] Map auto-zooms when user selects current location (currently shows zoomed out view)
- [ ] Analysis map auto-fits to show all amenities within max radius
- [ ] Sidebar simplified — only Saved Properties and Search buttons

**Polish:**
- [ ] Legend is horizontal at bottom of results map (currently vertical)
- [ ] Add missing icons for 10 categories (primary_school, secondary_school, university, shopping_mall, subway_station, atm, gas_station, post_office, police, fire_station, movie_theater)

### Out of Scope

<!-- Explicit boundaries -->

- Google/Apple OAuth implementation — buttons visible in UI but not functional (backend later)
- Pricing tier functionality — design only, no payment integration
- Saved Properties backend — UI built but backend persistence deferred
- Custom user-created categories — Google Places API constrains to predefined types
- Mobile app — web only for now

## Context

**Existing Codebase:**
- Backend: Spring Boot 4.0.1, Java 21, PostgreSQL 16, JWT auth
- Frontend: Next.js 16, React 19, TypeScript, TailwindCSS 4, Zustand
- Maps: Google Maps API (Geocoding, Places, Routes) with @vis.gl/react-google-maps
- Resilience: Resilience4j circuit breakers on Google API calls

**Wireframes:**
- Created in Google Stitch, located in `Home Radar FE/stitch/`
- 7 screens: login, landing, configuration, loading, analysis results, saved properties (2 variants)
- Dark theme with blue accent (#137fec), consistent design language

**Current State:**
- MVP functional but UI doesn't match wireframes
- Basic loading overlay (radar icon) instead of full-screen radar animation
- Vertical legend instead of horizontal
- Dashboard button creates confusing redirect flow
- Map zoom behavior requires manual adjustment

## Constraints

- **Tech Stack**: Must use existing Next.js/React/TailwindCSS frontend stack — no framework changes
- **Google Places API**: Categories limited to Google's predefined place types — cannot support custom categories
- **Icons**: Using Material Symbols (already integrated) — icon choices must exist in that set
- **Design**: Must match provided wireframes — no creative deviation

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Skip separate Configuration page | Configuration already exists inline in analyze section — separate page would be redundant | — Pending |
| Horizontal legend | Wireframes show horizontal; matches common map UI patterns | — Pending |
| Design-only OAuth/Pricing | Get UI right first, implement backend features later | — Pending |
| Simplified sidebar | User requested only Saved Properties + Search, not full nav from wireframes | — Pending |

---
*Last updated: 2026-01-25 after initialization*
