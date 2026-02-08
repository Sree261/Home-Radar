---
status: diagnosed
trigger: "analysis results page shows horizontal scrollbar at iPhone SE (320px) viewport"
created: 2026-02-08T00:00:00Z
updated: 2026-02-08T00:00:00Z
---

## Current Focus

hypothesis: Multiple overlapping overflow issues cause horizontal scroll at 320px
test: Static analysis of CSS overflow chain and width-breaking elements
expecting: Identify specific elements that exceed 320px or break containment
next_action: Return diagnosis

## Symptoms

expected: No horizontal scrollbar at 320px (iPhone SE) viewport
actual: Horizontal scrollbar appears despite no visible content overflow
errors: None
reproduction: View /analyze results view at 320px viewport width
started: Unknown

## Eliminated

(none - first pass analysis)

## Evidence

- timestamp: 2026-02-08
  checked: Overflow containment chain from root to map
  found: overflow-x-hidden is on the analyze page inner div (line 336), body (root layout line 47), and dashboard layout outer div (line 30) all have overflow-hidden. The chain is body -> dashboard-layout -> main -> analyze-page-div.
  implication: overflow-x-hidden is applied but something is generating scrollable width before it takes effect or on a parallel element

- timestamp: 2026-02-08
  checked: Mobile sticky footer in analyze/page.tsx (line 714)
  found: "fixed bottom-0 left-0 right-0" footer spans full viewport, should not cause overflow
  implication: Not the culprit

- timestamp: 2026-02-08
  checked: ResultsSheet component (fixed positioning)
  found: "fixed bottom-0 left-0 right-0" - full viewport width, should not overflow
  implication: Not the culprit

- timestamp: 2026-02-08
  checked: Google Maps container in ResultsMap.tsx line 106
  found: Map container has "w-full h-full rounded-lg sm:rounded-xl overflow-hidden border border-[#233648]" - properly contained
  implication: The Google Maps canvas itself is clipped by overflow-hidden on its parent

- timestamp: 2026-02-08
  checked: Results view map wrapper in analyze/page.tsx line 687
  found: "flex-1 p-2 sm:p-4" - at 320px, p-2 adds 8px padding on each side = 16px total. Map gets 304px. This is fine.
  implication: Padding is not the direct overflow cause

- timestamp: 2026-02-08
  checked: Score overlay in ResultsMap.tsx line 162
  found: "absolute top-3 left-3 ... max-w-[200px] sm:max-w-none" - at 320px, this overlay is max 200px wide positioned at left-12px inside the map container, so 200+12=212px - fits within 304px container
  implication: Score overlay is properly constrained

- timestamp: 2026-02-08
  checked: Property marker tooltip in ResultsMap.tsx line 122
  found: "absolute -top-14 left-1/2 -translate-x-1/2 ... whitespace-nowrap" - "Your Property" label uses whitespace-nowrap inside an AdvancedMarker. Google Maps AdvancedMarker renders into the DOM overlay layer which sits OUTSIDE the normal CSS flow of the map container.
  implication: HIGH SUSPECT - AdvancedMarker content with whitespace-nowrap renders in a Google Maps overlay pane that may not respect the parent overflow-hidden

- timestamp: 2026-02-08
  checked: Google Maps default UI controls
  found: fullscreenControl={true}, zoomControl={true} on ResultsMap. At 320px these controls add width. Google Maps renders controls in its own overlay container.
  implication: MODERATE SUSPECT - Google Maps control elements can extend beyond the iframe/container boundary

- timestamp: 2026-02-08
  checked: Dashboard layout structure at mobile (line 30)
  found: "flex h-dvh w-full overflow-hidden bg-[#101922] flex-col lg:flex-row" - the root dashboard div is flex-col on mobile with overflow-hidden and w-full
  implication: Properly constrained

- timestamp: 2026-02-08
  checked: Sidebar component at mobile
  found: Sidebar is "fixed inset-y-0 left-0 z-50 w-64 ... -translate-x-full" when closed. The mobile overlay is "fixed inset-0". Both are fixed-position when closed, sidebar is translated offscreen.
  implication: LOW SUSPECT - fixed + translate-x-full should not cause overflow, but some browsers may still account for the w-64 (256px) element in scroll calculation if translate is not properly handled

- timestamp: 2026-02-08
  checked: Header buttons in results view (line 349-386)
  found: "flex flex-wrap gap-2 sm:gap-3" containing "Back" button and "Save Property" button. Each has px-4 py-2 and text content. At 320px minus px-4 (16px each side) = 288px available. Two buttons with gap-2 could potentially exceed this if text is long.
  implication: MODERATE SUSPECT - "Back to Search" text is hidden on mobile (hidden sm:inline) leaving just "Back", and "Save Property" button. Both should fit in 288px with wrapping, but flex-wrap should handle it.

- timestamp: 2026-02-08
  checked: Google Maps InfoWindow in ResultsMap.tsx line 251
  found: "min-w-[180px] max-w-[260px] sm:min-w-[200px] sm:max-w-[280px]" - InfoWindow is a Google Maps overlay that renders in its own container outside the CSS flow
  implication: MODERATE SUSPECT - InfoWindow could extend beyond container at 320px if positioned near edge

## Resolution

root_cause: |
  There are TWO likely contributing causes for the horizontal scrollbar at 320px:

  **PRIMARY CAUSE: Google Maps overlay elements escaping containment**
  The Google Maps API renders AdvancedMarker content, InfoWindows, and map controls
  in overlay panes that sit in the DOM as children of the map container but are
  absolutely/fixed positioned by Google's own CSS. The `overflow-hidden` on the
  ResultsMap border container (ResultsMap.tsx line 106) clips the map canvas/tiles,
  but Google Maps overlay panes (gm-style, gm-control-container, etc.) may use
  CSS that overrides or escapes the overflow clipping. At 320px, even a few pixels
  of overflow from map controls or the "Your Property" marker tooltip
  (whitespace-nowrap on line 122) can trigger a scrollbar.

  Specifically:
  - The "Your Property" tooltip (ResultsMap.tsx line 122-125) uses `whitespace-nowrap`
    and is rendered via AdvancedMarker which places it in a Google Maps overlay div.
    This overlay div is positioned by Google Maps JS, not by CSS containment rules.
  - Google Maps default controls (zoom, fullscreen) rendered at 320px viewport can
    extend beyond the map container boundary.

  **SECONDARY CAUSE: Missing overflow-x-hidden on the right panel (map panel)**
  The map panel wrapper at analyze/page.tsx line 656 has `overflow-hidden` via the
  class string, BUT the parent flex container at line 404 only has `overflow-hidden`
  (not `overflow-x-hidden` specifically). The overflow-x-hidden is only on the
  outermost wrapper (line 336). However, the flex-1 map panel itself does have
  `overflow-hidden`. The issue is that Google Maps injects elements that can
  participate in scroll width calculation even when visually clipped.

  **WHY overflow-x-hidden on line 336 does not fully work:**
  The `overflow-x-hidden` on the outer div (line 336) should theoretically hide
  all horizontal overflow. However, `fixed` positioned elements (like the
  ResultsSheet at line 21 and the mobile sticky footer at line 714) are positioned
  relative to the viewport, not the overflow container. If any fixed-position element
  or Google Maps overlay pane contributes to document scroll width, the browser's
  scrollbar appears on `<html>` or `<body>`, not on the overflow-x-hidden div.

  The body has `overflow-x-hidden` (root layout line 47), which should catch this.
  But in some mobile browsers (especially iOS Safari and Chrome on Android),
  `overflow-x: hidden` on body does not prevent horizontal scrolling if the `<html>`
  element itself has overflow. The root `<html>` element has no overflow constraint.

fix: (not applied - diagnosis only)
verification: (not verified - diagnosis only)
files_changed: []
