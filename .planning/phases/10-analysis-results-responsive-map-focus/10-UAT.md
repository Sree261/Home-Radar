---
status: fixes_implemented
phase: 10-analysis-results-responsive-map-focus
source: 10-01-SUMMARY.md
started: 2026-02-08T20:00:00Z
updated: 2026-02-09T08:29:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Map Auto-Zooms to Property and Amenities
expected: Run an analysis on any address with amenities selected. When results load, the map should automatically zoom and center to show the property marker and surrounding amenity markers fitted to the viewport.
result: issue
reported: "Works on desktop but a zoom is a bit far. For iphone se view, the map is not clear as the text boxes below superimpose it. Also its not zoomed in to the users location"
severity: major

### 2. Map Re-Fits When Toggling Category Filters
expected: On the results page, toggle an amenity category filter on/off. The map should re-zoom to fit only the property and the currently visible amenity markers.
result: pass

### 3. Map Centers on Property When No Amenities Visible
expected: On the results page, filter out all amenity categories so none are visible. The map should center on the property location at a reasonable zoom level (not zoomed to street level or fully zoomed out).
result: pass

### 4. No Horizontal Scrolling on Results Page (Mobile)
expected: View the analysis results page at a narrow viewport (320px / iPhone SE). There should be no horizontal scrollbar and no content overflowing to the right.
result: issue
reported: "No content overflow. But i do sees a horizontal scroll bar"
severity: minor

### 5. Map Container Sizing on Mobile
expected: On the results page at mobile viewport (320px), the map should fill the available space without collapsing to zero height or overflowing beyond the screen.
result: issue
reported: "the map is not visible properly on mobile"
severity: major

### 6. Results Page Layout on Desktop
expected: On the results page at desktop viewport (1024px+), the results panel and map should display side-by-side with correct proportions — no overlapping or cut-off content.
result: pass

## Summary

total: 6
passed: 3
issues: 3
pending: 0
skipped: 0

## Gaps

- truth: "Map auto-zooms to show property and amenity markers fitted to viewport"
  status: failed
  reason: "User reported: Works on desktop but a zoom is a bit far. For iphone se view, the map is not clear as the text boxes below superimpose it. Also its not zoomed in to the users location"
  severity: major
  test: 1
  root_cause: "Three sub-issues: (1) fitBounds includes ALL amenities in all visible categories causing wide zoom — no min zoom floor. (2) ResultsSheet covers 55vh from bottom leaving only ~52px visible map on iPhone SE. (3) fitBounds bottom padding is 20px but ResultsSheet covers ~264px, so markers center behind sheet."
  artifacts:
    - path: "Home Radar FE/homeradar-ui/src/components/map/ResultsMap.tsx"
      issue: "fitBounds includes all amenities (lines 60-68), no min zoom, bottom padding 20px ignores sheet (line 72)"
    - path: "Home Radar FE/homeradar-ui/src/components/analysis/ResultsSheet.tsx"
      issue: "Collapsed height min(450px, 55vh) covers most of mobile viewport (line 23)"
  missing:
    - "Set min zoom floor (13-14) or limit bounds to closest amenity per category"
    - "Reduce ResultsSheet collapsed height on mobile (e.g., min(280px, 40vh))"
    - "Increase fitBounds bottom padding on mobile to account for sheet height (~350px)"
  debug_session: ".planning/debug/results-map-issues.md"
- truth: "Map fills available space on mobile without collapsing or overflowing"
  status: failed
  reason: "User reported: the map is not visible properly on mobile"
  severity: major
  test: 5
  root_cause: "ResultsSheet (fixed, z-40) covers min(450px, 55vh) from bottom. On iPhone SE (~480px usable), map gets ~316px via flex-1 but sheet covers ~264px of it, leaving ~52px visible. Score overlay takes 200px width (62.5% of 320px screen). Combined, usable map area is a tiny sliver."
  artifacts:
    - path: "Home Radar FE/homeradar-ui/src/components/analysis/ResultsSheet.tsx"
      issue: "Fixed position sheet covers 55vh of viewport (line 21-25)"
    - path: "Home Radar FE/homeradar-ui/src/components/map/ResultsMap.tsx"
      issue: "Score overlay max-w-[200px] too wide for 320px (line 162)"
    - path: "Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/page.tsx"
      issue: "No padding-bottom on map container to compensate for sheet (lines 656-659, 702-709)"
  missing:
    - "Reduce collapsed ResultsSheet height on mobile or add map/sheet toggle"
    - "Hide or shrink score overlay on mobile (info duplicated in ResultsSheet)"
    - "Add padding-bottom to map container matching sheet height on mobile"
  debug_session: ".planning/debug/map-not-visible-mobile-results.md"
- truth: "No horizontal scrollbar on results page at mobile viewport"
  status: failed
  reason: "User reported: No content overflow. But i do sees a horizontal scroll bar"
  severity: minor
  test: 4
  root_cause: "Google Maps overlay elements (AdvancedMarker tooltips with whitespace-nowrap, map controls) render in overlay panes that escape CSS overflow-hidden. The overflow-x-hidden on the outer div doesn't prevent html-level scrollbar from fixed-position elements or Maps overlays. Missing overflow-x:hidden on html element."
  artifacts:
    - path: "Home Radar FE/homeradar-ui/src/components/map/ResultsMap.tsx"
      issue: "AdvancedMarker 'Your Property' tooltip uses whitespace-nowrap (line 122), renders in Google Maps overlay pane outside CSS containment"
    - path: "Home Radar FE/homeradar-ui/src/app/(dashboard)/analyze/page.tsx"
      issue: "overflow-x-hidden on div (line 336) doesn't catch fixed-position or Maps overlay overflow"
  missing:
    - "Add overflow-x: hidden to html element via global CSS"
    - "Or add overflow-x: hidden to the root layout body element if not already present"
  debug_session: ".planning/debug/analyze-page-horizontal-scroll.md"
