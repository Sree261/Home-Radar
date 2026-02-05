# Home Radar

## What This Is

Home Radar is a location analysis tool that helps users understand how well an address fits their lifestyle based on nearby amenities. Users configure which amenities matter to them (groceries, gyms, transit, etc.), enter an address, and get a scored breakdown with map visualization showing what's nearby. Built with a Spring Boot backend and Next.js frontend, deployed on Google Cloud.

## Core Value

Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.

## Requirements

### Validated

- ✓ Property analysis with weighted scoring by amenity priority — v1.0
- ✓ Amenity discovery with 27 types, preset bundles, category browsing — v1.1
- ✓ Configuration persistence with auto-save and backend sync — v1.1
- ✓ Results display with distance ranking, travel times, Google Maps links — v1.1
- ✓ Map visualization with unique property marker and 27 distinct amenity colors — v1.1
- ✓ Save property with full analysis snapshot persistence — v1.1
- ✓ Saved properties history page — v1.1
- ✓ Email/password authentication with JWT — v1.0
- ✓ User preference management with debounced auto-save — v1.1
- ✓ Consistent amenity icons between configuration and results — v1.1
- ✓ Preset review filters (Any, 500+, 1000+, 5000+) — v1.1

### Active

- [ ] Full responsive design across all pages (mobile and desktop) without UX compromise
- [ ] Results page map properly centered and zoomed on mobile
- [ ] User profile page functional (buttons trigger correct actions)
- [ ] All user flows verified and working (navigation, back buttons, login flow)
- [ ] OAuth authentication (Google) working end-to-end

### Out of Scope

- Apple OAuth — not requested, can be added later
- GitHub OAuth — not requested for this milestone
- New features or functionality — this milestone is about polish and reliability, not new capabilities
- Mobile native app — web responsive is sufficient

## Context

- v1.1 milestone (Analyze Page Overhaul) is fully complete — 5 phases shipped
- Significant UI and backend work done outside of GSD tracking
- Some components already have responsive styles but the overall experience breaks on mobile
- Known breakage: results page map not centered/zoomed properly on mobile
- User profile page exists but buttons are non-functional
- User flows (back navigation, login redirects, etc.) haven't been systematically verified
- OAuth infrastructure exists in backend (Spring Security OAuth2 Client) but hasn't been wired up end-to-end
- Frontend uses Tailwind CSS 4 — responsive utilities available
- Existing mobile-specific component: ResultsSheet.tsx (mobile results sheet)

## Constraints

- **Tech stack**: Must use existing stack (Spring Boot 4, Next.js 16, Tailwind CSS 4, Zustand) — established codebase
- **UX**: Responsive changes must not degrade desktop experience — both views must work well
- **API**: No backend API changes needed for responsiveness — this is primarily frontend work
- **OAuth provider**: Google OAuth only for this milestone — backend already has Spring OAuth2 Client configured

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Responsive-first milestone before new features | Polish and reliability build user trust before adding complexity | — Pending |
| OAuth as lowest priority within milestone | Core UX (responsiveness, flows) matters more than auth method | — Pending |
| Mobile + desktop parity, not mobile-first | Existing users likely on desktop, mobile is additive | — Pending |

---
*Last updated: 2026-02-05 after initialization*
