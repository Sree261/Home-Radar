---
status: diagnosed
trigger: "analysis results page map: desktop zoom too far, mobile text overlay, mobile not zoomed to location"
created: 2026-02-08T00:00:00Z
updated: 2026-02-08T00:00:00Z
---

## Current Focus

hypothesis: Three distinct root causes identified for three sub-issues
test: Code analysis complete
expecting: N/A
next_action: Return structured diagnosis

## Symptoms

expected: (1) Desktop map zooms close enough to see amenities clearly. (2) Mobile text/overlays don't cover the map. (3) Mobile map centers on analyzed location.
actual: (1) Desktop zoom feels too far after fitBounds. (2) iPhone SE 320px text boxes superimpose the map. (3) Mobile map not zoomed to user's location.
errors: None (visual/UX issues)
reproduction: Run analysis, view results on desktop and iPhone SE
started: Current implementation

## Evidence

- timestamp: 2026-02-08
  checked: ResultsMap.tsx fitBounds logic (lines 50-86)
  found: fitBounds padding is {top:80, right:20, bottom:20, left:20}. Zoom cap is 16 (max only). No minimum zoom floor. No bottom padding accounting for mobile sheet.
  implication: Desktop zoom is purely determined by fitBounds with no minimum zoom enforcement. If amenities are spread far, zoom stays low.

- timestamp: 2026-02-08
  checked: ResultsSheet.tsx (lines 19-26)
  found: Fixed-position bottom sheet with height min(450px, 55vh). On iPhone SE (568px viewport height), 55vh = 312px. The sheet covers 55% of the screen from the bottom. z-index 40.
  implication: The sheet covers over half the map viewport on small screens. The map has no awareness of this overlay.

- timestamp: 2026-02-08
  checked: analyze/page.tsx results mode layout (lines 656-697)
  found: Map container is `h-full min-h-0` inside flex-1. On mobile, the ResultsSheet is a fixed overlay (not in flow), so the map renders full viewport height BUT 55% is hidden behind the sheet. The left panel is `hidden lg:flex` so it's hidden on mobile.
  implication: Map thinks it has full viewport but user only sees top ~45%. fitBounds centers content in full container, meaning the property marker likely falls behind the sheet.

- timestamp: 2026-02-08
  checked: ResultsMap.tsx fitBounds padding (line 72)
  found: Bottom padding is only 20px. On mobile, the bottom ~55vh is covered by the sheet. fitBounds doesn't know about this.
  implication: fitBounds positions markers assuming 20px bottom margin, but 312px+ of the bottom is actually obscured. The property marker and nearby amenities are likely hidden behind the sheet.

- timestamp: 2026-02-08
  checked: ResultsMap.tsx score overlay (lines 161-189)
  found: Score overlay is absolute positioned top-left with max-w-[200px] on mobile. On 320px screen, 200px is 62.5% of width. Combined with map controls on the right, very little map is visible.
  implication: On iPhone SE, the score overlay + Google Maps controls + bottom sheet leave almost no visible map area.

## Eliminated

(none - direct code analysis, not hypothesis testing)

## Resolution

root_cause: See structured diagnosis below - three distinct causes
fix: (diagnosis only)
verification: (diagnosis only)
files_changed: []
