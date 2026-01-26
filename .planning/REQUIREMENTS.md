# Requirements: Home Radar

**Defined:** 2026-01-25
**Core Value:** Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.

## v1.1 Requirements

Requirements for Analyze Page Overhaul milestone.

### Amenity Discovery

- [ ] **DISC-01**: User can select from preset bundles (Family, Young Professional, Retiree, etc.) to quick-start amenity configuration
- [ ] **DISC-02**: User can browse all 27 amenities grouped by category (Food, Health, Transport, Shopping, etc.)
- [ ] **DISC-03**: Reviews filter uses preset options (Any, 500+, 1000+, 5000+) instead of number input

### Configuration Persistence

- [ ] **CONF-01**: User's amenity configuration auto-saves to backend when modified
- [ ] **CONF-02**: User's saved configuration restores automatically when returning to analyze page
- [ ] **CONF-03**: Backend provides endpoint to save/retrieve user's default amenity config

### Results Display

- [ ] **RESL-01**: Remove "+5% vs average" text from results
- [ ] **RESL-02**: First amenity category auto-selected in breakdown (no empty state)
- [ ] **RESL-03**: Places shown ranked by distance for selected amenity category
- [ ] **RESL-04**: Amenity icons consistent between configuration and results pages
- [ ] **RESL-05**: Each place shows both driving time and walking time
- [ ] **RESL-06**: Each place links to Google Maps
- [ ] **RESL-07**: Backend returns Google Maps URL (or place_id) in API response
- [ ] **RESL-08**: Remove Export PDF and Save Report buttons from results page

### Map Visualization

- [ ] **MAPV-01**: User's selected property marker has unique standout color/style
- [ ] **MAPV-02**: Each amenity category has distinct marker color (no duplicates across 27 categories)

### Save Property

- [ ] **SAVE-01**: "Save Property" button appears on results page after analysis
- [ ] **SAVE-02**: Clicking "Save Property" persists full analysis snapshot to backend
- [ ] **SAVE-03**: Backend provides endpoint to save analysis snapshot (score, breakdown, all places)
- [ ] **SAVE-04**: Backend provides endpoint to retrieve user's saved properties
- [ ] **SAVE-05**: Saved Properties page displays user's saved analyses with scores

## Future Requirements

Deferred to later milestones. Tracked but not in current roadmap.

### Authentication

- **AUTH-01**: User can login with Google OAuth
- **AUTH-02**: User can login with Apple OAuth

### Monetization

- **MONET-01**: User can view subscription tier options
- **MONET-02**: User can subscribe to paid tier
- **MONET-03**: Free tier has usage limits

### Mobile

- **MOBL-01**: Analyze page is responsive on mobile devices
- **MOBL-02**: Results page is responsive on mobile devices
- **MOBL-03**: Saved Properties page is responsive on mobile devices

### Advanced Config

- **ADVCONF-01**: User can save multiple named configurations
- **ADVCONF-02**: User can switch between saved configurations

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Custom user-created amenity categories | Google Places API constrains to predefined types |
| Real-time collaboration | Not core to location analysis value |
| Property price data integration | Different data source, significant scope |
| Neighborhood safety scores | Requires additional API, defer to future |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DISC-01 | Phase 4 | Pending |
| DISC-02 | Phase 4 | Pending |
| DISC-03 | Phase 4 | Pending |
| CONF-01 | Phase 3 | Pending |
| CONF-02 | Phase 3 | Pending |
| CONF-03 | Phase 2 | Pending |
| RESL-01 | Phase 1 | Complete |
| RESL-02 | Phase 1 | Complete |
| RESL-03 | Phase 1 | Complete |
| RESL-04 | Phase 1 | Complete |
| RESL-05 | Phase 3 | Pending |
| RESL-06 | Phase 3 | Pending |
| RESL-07 | Phase 2 | Pending |
| RESL-08 | Phase 1 | Complete |
| MAPV-01 | Phase 1 | Complete |
| MAPV-02 | Phase 1 | Complete |
| SAVE-01 | Phase 5 | Pending |
| SAVE-02 | Phase 5 | Pending |
| SAVE-03 | Phase 5 | Pending |
| SAVE-04 | Phase 5 | Pending |
| SAVE-05 | Phase 5 | Pending |

**Coverage:**
- v1.1 requirements: 21 total
- Mapped to phases: 21
- Unmapped: 0

---
*Requirements defined: 2026-01-25*
*Last updated: 2026-01-26 after Phase 1 completion*
