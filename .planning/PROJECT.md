# Home Radar

## What This Is

Home Radar is a location analysis tool that helps users evaluate addresses based on nearby amenities. Users configure which amenities matter to them (schools, gyms, grocery stores, etc.), set importance levels and distance preferences, and receive a match score for any location. MVP is deployed on GCP Cloud Run — this milestone focuses on improving the analyze page UX and adding backend persistence.

## Current Milestone: v1.1 Analyze Page Overhaul

**Goal:** Make the analyze page more intuitive and persist user configurations and saved properties to backend.

**Target features:**
- Amenity discovery via presets and browsable categories
- User config persistence (backend)
- Improved results display with travel times and Google Maps links
- Save Property functionality (backend + frontend)

## Core Value

**Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.**

If everything else fails, the core analysis flow must work: select location → configure preferences → get a meaningful score with clear breakdown.

## Requirements

### Validated

<!-- Shipped and confirmed working -->

- ✓ User can register and login with email/password — v1.0
- ✓ User can search and select a location on the map — v1.0
- ✓ User can add amenity categories from predefined list (27 Google Places types) — v1.0
- ✓ User can configure priority, max distance, min rating, min reviews per amenity — v1.0
- ✓ User can analyze a location and receive an overall match score — v1.0
- ✓ User can see score breakdown by category with closest place details — v1.0
- ✓ User can see amenities plotted on map with color-coded markers — v1.0
- ✓ Backend seeds 27 amenity categories mapped to Google Places API types — v1.0
- ✓ UI matches wireframes (login, landing, config, loading, results, saved properties) — v1.0
- ✓ Radar loading animation, horizontal legend, simplified sidebar — v1.0
- ✓ Map auto-zooms on location selection — v1.0
- ✓ Deployed on GCP Cloud Run — v1.0

### Active

<!-- Current scope: v1.1 Analyze Page Overhaul -->

**Amenity Discovery UX:**
- [ ] User can select preset bundles (Family, Young Professional, etc.) to quick-start configuration
- [ ] User can browse all 27 amenities in grouped categories (Food, Health, Transport, etc.)
- [ ] Reviews counter uses preset options (Any, 500+, 1000+) instead of number input

**Configuration Persistence:**
- [ ] User's amenity config auto-saves to backend (tied to account)
- [ ] User's config restores when returning to analyze page

**Results Page Improvements:**
- [ ] Remove "+5% vs average" text
- [ ] Auto-select first amenity in breakdown (no empty state)
- [ ] Show places ranked by distance for selected amenity
- [ ] Icons consistent across config and results pages
- [ ] Show both driving time and walking time per place
- [ ] Remove Export PDF and Save Report buttons
- [ ] Each place links to Google Maps
- [ ] Map markers use distinct colors (no duplicates, user property stands out)

**Save Property:**
- [ ] "Save Property" button on results page saves full analysis snapshot
- [ ] Saved properties persist to backend (user account)
- [ ] Saved Properties page displays user's saved analyses

### Out of Scope

<!-- Explicit boundaries -->

- Google/Apple OAuth implementation — buttons visible in UI but not functional (v1.2+)
- Pricing tier functionality — design only, no payment integration (v1.2+)
- Custom user-created categories — Google Places API constrains to predefined types
- Multiple named configs — single default config per user for now (add if usage demands)
- Mobile responsive design — desktop only for v1.1, mobile pass in future milestone
- Mobile app — web only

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
- ✅ MVP complete and deployed on GCP Cloud Run
- ✅ UI overhaul complete — all pages match wireframes
- ✅ Core analysis flow working end-to-end
- ⚠️ User config lost on page reload (no persistence)
- ⚠️ Saved Properties UI exists but backend not implemented
- ⚠️ Amenity discovery requires user to know what to search for

## Constraints

- **Tech Stack**: Must use existing Next.js/React/TailwindCSS frontend stack — no framework changes
- **Google Places API**: Categories limited to Google's predefined place types — cannot support custom categories
- **Icons**: Using Material Symbols (already integrated) — icon choices must exist in that set
- **Design**: Must match provided wireframes — no creative deviation

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Skip separate Configuration page | Configuration already exists inline in analyze section — separate page would be redundant | ✅ Done |
| Horizontal legend | Wireframes show horizontal; matches common map UI patterns | ✅ Done |
| Design-only OAuth/Pricing | Get UI right first, implement backend features later | ✅ Done |
| Simplified sidebar | User requested only Saved Properties + Search, not full nav from wireframes | ✅ Done |
| Single default config | Start simple — one auto-saved config per user. Add named configs later if usage demands | — Pending |
| Desktop only for v1.1 | Focus on features, defer mobile responsive to dedicated milestone | — Pending |
| Preset review counts | "500+", "1000+" easier than typing exact numbers | — Pending |
| Save full analysis snapshot | Store everything user sees on results page, not just location | — Pending |

---
*Last updated: 2026-01-25 — Starting v1.1 milestone*
