---
status: complete
phase: 10-analysis-results-responsive-map-focus
source: 10-01-SUMMARY.md
started: 2026-02-08T20:00:00Z
updated: 2026-02-08T20:10:00Z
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
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "Map fills available space on mobile without collapsing or overflowing"
  status: failed
  reason: "User reported: the map is not visible properly on mobile"
  severity: major
  test: 5
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
- truth: "No horizontal scrollbar on results page at mobile viewport"
  status: failed
  reason: "User reported: No content overflow. But i do sees a horizontal scroll bar"
  severity: minor
  test: 4
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
