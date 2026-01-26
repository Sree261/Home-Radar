# Roadmap: Home Radar

## Overview

Milestone v1.1 transforms the analyze page from a functional MVP into a polished, user-friendly experience. We start with immediate visual wins and UX fixes, then build backend persistence for configurations and saved properties, and finally enhance amenity discovery with presets and better browsing.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Results Page Quick Wins** - Immediate UX improvements (frontend only)
- [ ] **Phase 2: Backend - Config & Google Maps** - Persistence and maps foundation
- [ ] **Phase 3: Frontend - Config Persistence & Travel Times** - Enhanced place info and auto-save
- [ ] **Phase 4: Amenity Discovery UX** - Presets, browsing, and review filters
- [ ] **Phase 5: Save Property** - Full save functionality (backend + frontend)

## Phase Details

### Phase 1: Results Page Quick Wins
**Goal**: Results page has polished UX with consistent icons, better map markers, and cleaner layout
**Depends on**: Nothing (first phase)
**Requirements**: RESL-01, RESL-02, RESL-03, RESL-04, RESL-08, MAPV-01, MAPV-02
**Success Criteria** (what must be TRUE):
  1. User sees their selected property with a distinct marker color on the map
  2. User sees 27 unique amenity marker colors on the map (no duplicates)
  3. User sees first amenity category auto-selected in breakdown (no empty state)
  4. User sees places ranked by distance for selected amenity category
  5. User sees consistent amenity icons between configuration and results pages
  6. User sees Export PDF and Save Report buttons removed from results page
  7. User no longer sees "+5% vs average" text in results
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Create shared amenity configuration (icons + 27 unique colors)
- [x] 01-02-PLAN.md — Integrate shared config, remove buttons/badge, update property marker

### Phase 2: Backend - Config & Google Maps
**Goal**: Backend provides endpoints to persist user configurations and return Google Maps URLs
**Depends on**: Phase 1
**Requirements**: CONF-03, RESL-07
**Success Criteria** (what must be TRUE):
  1. Backend accepts POST request to save user's default amenity configuration
  2. Backend returns user's saved configuration on GET request
  3. Backend includes Google Maps URL (or place_id) in analysis API response for each place
**Plans**: 2 plans

Plans:
- [ ] 02-01-PLAN.md — Add Google Maps URL to analysis API response
- [ ] 02-02-PLAN.md — Add secure batch save/get endpoints for user preferences

### Phase 3: Frontend - Config Persistence & Travel Times
**Goal**: Users see their configurations auto-save and restore, plus enhanced place information with travel times and map links
**Depends on**: Phase 2
**Requirements**: CONF-01, CONF-02, RESL-05, RESL-06
**Success Criteria** (what must be TRUE):
  1. User's amenity configuration automatically saves to backend when modified
  2. User's saved configuration restores automatically when returning to analyze page
  3. User sees both driving time and walking time for each place in results
  4. User can click a place to open it directly in Google Maps
**Plans**: TBD

Plans:
- [ ] 03-01: [TBD during planning]

### Phase 4: Amenity Discovery UX
**Goal**: Users can quickly configure amenities using presets, browse all 27 amenities by category, and use preset review filters
**Depends on**: Phase 3
**Requirements**: DISC-01, DISC-02, DISC-03
**Success Criteria** (what must be TRUE):
  1. User can select from preset bundles (Family, Young Professional, Retiree) to quick-start amenity configuration
  2. User can browse all 27 amenities grouped by category (Food, Health, Transport, Shopping)
  3. User sees reviews filter with preset options (Any, 500+, 1000+, 5000+) instead of number input
**Plans**: TBD

Plans:
- [ ] 04-01: [TBD during planning]

### Phase 5: Save Property
**Goal**: Users can save full analysis snapshots and view them later on a dedicated saved properties page
**Depends on**: Phase 4
**Requirements**: SAVE-01, SAVE-02, SAVE-03, SAVE-04, SAVE-05
**Success Criteria** (what must be TRUE):
  1. User sees "Save Property" button on results page after analysis completes
  2. User can click "Save Property" to persist full analysis snapshot (score, breakdown, all places)
  3. Backend accepts POST request to save analysis snapshot with full data
  4. Backend returns list of user's saved properties on GET request
  5. User can navigate to Saved Properties page and see all saved analyses with scores
**Plans**: TBD

Plans:
- [ ] 05-01: [TBD during planning]

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Results Page Quick Wins | 2/2 | Complete | 2026-01-26 |
| 2. Backend - Config & Google Maps | 0/2 | Not started | - |
| 3. Frontend - Config Persistence & Travel Times | 0/? | Not started | - |
| 4. Amenity Discovery UX | 0/? | Not started | - |
| 5. Save Property | 0/? | Not started | - |
