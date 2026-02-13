# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-05)

**Core value:** Users can quickly understand how well a location fits their lifestyle based on the amenities that matter to them.
**Current focus:** v1.2 milestone complete — documentation finalized

## Current Position

Phase: Milestone v1.2 Complete
Status: All phases verified
Last activity: 2026-02-09 - Completed quick task 1: Fix hamburger menu issues

Progress: [██████████] 100% (21/21 plans complete across milestone)

## Performance Metrics

**Velocity:**
- Total plans completed: 19 (v1.2)
- Average duration: 5.6 min
- Total execution time: 1.9 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-responsive-shell | 3/3 | 34 min | 11 min |
| 02-auth-public-pages | 2/2 | 10 min | 5 min |
| 03-dashboard-history-pages | 2/2 | 15 min | 7.5 min |
| 04-analyze-page-results-map | 2/2 | 11 min | 5.5 min |
| 05-user-profile | 2/2 | 10 min | 5 min |
| 06-user-flows | 1/1 | 7 min | 7 min |
| 07-google-oauth | 2/2 | 13 min | 6.5 min |
| 08-ui-polish-hamburger-refinements | 1/1 | 8 min | 8 min |
| 09-analyze-page-responsive-ux-polish | 1/1 | 5 min | 5 min |
| 10-analysis-results-responsive-map-focus | 1/1 | 6 min | 6 min |
| 11-analyze-results-page-ux-improvements | 2/2 | 8 min | 4 min |

**Recent Trend:**
- Last plan: 07-01 (3 min)
- Trend: Phase 7 complete - Google OAuth backend integration

*Updated after each plan completion*
| Phase 07 P01 | 3 | 2 tasks | 6 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Responsive-first milestone before new features (polish builds trust)
- OAuth is lowest priority within this milestone
- Mobile + desktop parity, not mobile-first (existing users on desktop)

**From 01-01:**
- Use CSS clamp() for fluid typography instead of discrete breakpoints
- Override Tailwind's default --font-size-* variables for automatic scaling across all text-* utilities
- Use 100dvh instead of 100vh for mobile browser chrome handling
- Maximum zoom set to 5 for accessibility (WCAG requirement), not 1

**From 01-03:**
- Removed Preferences link from navbar (desktop + mobile) to match sidebar navigation
- Use CSS transitions instead of conditional render for smoother dropdown animations
- Apply 44x44px touch targets to all interactive elements per WCAG requirements

**From 02-01:**
- Use flex-col sm:flex-row for hero CTA stacking on mobile
- Reduce card padding from p-8 to p-6 md:p-8 to prevent 320px overflow
- Increase social icons from 40x40px to 44x44px for touch target compliance
- Add inline-flex min-h-[44px] py-2 px-2 to footer text links for touch targets

**From 02-02:**
- Use flex-col lg:flex-row for split-screen layouts that collapse on mobile
- Hide decorative UI elements on mobile (hidden sm:block) to prevent layout issues
- Add autocomplete attributes on all form inputs for better autofill UX
- Stack form controls vertically on mobile (flex-col sm:flex-row) for touch-friendly spacing
- Add explicit min-h-[44px] touch targets even when h-12 present as defensive measure

**From 03-01:**
- Use flex-wrap for pill collections that need to wrap on mobile
- Use w-full sm:w-auto pattern for mobile full-width, desktop auto-width controls
- Use self-end sm:self-auto for mobile right-alignment
- Hide labels on mobile with hidden sm:inline to save horizontal space
- Increase toggle sizes beyond minimal measurements for better touch accessibility

**From 03-02:**
- Use opacity-100 sm:opacity-0 sm:group-hover:opacity-100 for mobile-visible, desktop-hover-reveal pattern
- Enhanced empty states should differentiate between no data vs no search matches with appropriate CTAs
- Delete buttons and critical controls must be visible on mobile (not hidden behind hover-only states)
- Responsive min-heights for cards (e.g., min-h-[200px] sm:min-h-[320px]) prevent awkward whitespace on mobile

**From 04-01:**
- Use pb-24 lg:pb-0 on scrollable containers to prevent overlap with mobile sticky footers
- Use grid-cols-2 sm:grid-cols-3 for preset/chip grids (safer on 320px devices)
- Use size-11 (44px) standard for icon-only action buttons on mobile
- Add min-h-[44px] to all interactive elements as defensive measure (even when visual height exceeds 44px)

**From 04-02:**
- Use min(value, vh) for viewport-proportional fixed heights (e.g., min(450px, 55vh) for bottom sheet)
- Use max-w-[200px] sm:max-w-none for compact map overlays on mobile
- Use percentage-based inset positioning (10%, 20%, 30%) for scalable animations
- Hide desktop nav on mobile with hidden sm:flex pattern
- Responsive button text (e.g., "Back" on mobile, "Back to Search" on desktop)

**From 05-01:**
- Email is read-only in user profile (no email verification flow exists)
- UserProfileResponse DTO structurally excludes password - no serialization path can expose it
- Only name field is editable in profile update
- Use @AuthenticationPrincipal pattern for JWT-authenticated endpoints
- Frontend validation rules mirror backend constraints

**From 05-02:**
- Explicit field extraction in handleSaved prevents type mismatch (UserProfileResponse has createdAt, User type does not)
- Profile page fetches via userApi.getMe() for fresh data (not solely from authStore)
- Email field shown as disabled with helper text for clarity
- Edit button: icon-only on mobile, text+icon on desktop for space optimization
- Sidebar "Account Settings" renamed to "Profile" with person icon

**From 09-01:**
- Use left-4 sm:left-auto sm:right-4 pattern for mobile-left, desktop-right positioning
- Use sticky top-0 z-20 for tab switchers within overflow-y-auto scroll containers
- Use scrollIntoView with 100ms setTimeout after state updates for smooth scroll
- Move UI elements to bottom-left on mobile to separate from right-aligned controls
- Add left-16 clearance for bottom overlays when left-positioned controls present

**From 10-01:**
- Use uncontrolled map (defaultCenter/defaultZoom) with programmatic fitBounds for auto-zoom behavior
- Cap maximum zoom at 16 via event.addListenerOnce to prevent over-zooming on tight clusters
- Use h-full min-h-0 pattern in results mode to prevent flex child overflow
- Use p-2 sm:p-4 for map containers to save horizontal space on narrow viewports

**From 11-01:**
- Dynamic score descriptions based on score thresholds (≥85/≥70/≥50/<50) for accurate user feedback
- Remove artificial limits on filter pills to show all user-selected categories
- Category-first hierarchy in breakdown items for better scannability (category name primary, place name secondary)
- Touch gesture pattern: useRef for tracking state (avoid re-renders), useState for visual offset during drag
- 50px drag threshold for mobile bottom sheet expand/collapse balances sensitivity vs accidental triggers
- Disable CSS transition during active drag to prevent visual jank

**From 11-02:**
- Lifted state pattern for cross-component coordination (selectedPlaceId and highlightedCategory in parent)
- Auto-clear highlights after 3 seconds to prevent permanent selection state
- Dual selection logic: map markers check both internal state and external prop for flexible highlighting
- Programmatic scroll with delay: useEffect watching prop, setTimeout before scrollIntoView
- Place items in panel use hover styling to indicate clickability

**From 07-01:**
- Use client-side Google Identity Services + backend token verification instead of Spring OAuth2 redirect flow (SPA architecture requires JWT exchange, not redirects)
- Prevent email collision between LOCAL and GOOGLE providers with 409 conflict error (no silent account merging)
- Store Google's sub (subject) as oauthId, not email (Google user ID is immutable, email can change)
- Set password=null for OAuth users to prevent LOCAL login attempts

### Roadmap Evolution

- Phase 11 added: Analyze Results Page UX Improvements

### Pending Todos

None yet.

### Blockers/Concerns

None - all v1.2 milestone phases complete.

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 1 | Fix hamburger menu: disable Analyze Location button, remove hardcoded Alex Morgan profile, consolidate profile/hamburger buttons, ensure logout visible | 2026-02-09 | 25411f1 | [1-fix-hamburger-menu-disable-analyze-locat](./quick/1-fix-hamburger-menu-disable-analyze-locat/) |

## Session Continuity

Last session: 2026-02-12T16:01:07Z
Stopped at: Completed Phase 07 (Google OAuth)
Resume file: .planning/STATE.md
Next: Milestone v1.2 complete. Ready for next milestone planning.

