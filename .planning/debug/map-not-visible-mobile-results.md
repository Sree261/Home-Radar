---
status: diagnosed
trigger: "map not visible properly on mobile (iPhone SE 320px) on analysis results page"
created: 2026-02-08T00:00:00Z
updated: 2026-02-08T00:00:00Z
---

## Current Focus

hypothesis: Map collapses to zero height on mobile in results mode due to flex-col-reverse layout + h-full/min-h-0 + ResultsSheet fully covering it
test: Trace the height chain from layout.tsx down to the GoogleMap div
expecting: Find that the map gets no intrinsic height and/or is fully obscured by the fixed ResultsSheet
next_action: Document root cause

## Symptoms

expected: Map should be visible on mobile (iPhone SE 320px) in results mode
actual: Map is "not visible properly" on mobile
errors: None (visual/layout issue)
reproduction: Run analysis on iPhone SE (320px), view results
started: Unknown

## Eliminated

(none - root cause found on first pass)

## Evidence

- timestamp: 2026-02-08T00:01:00Z
  checked: Dashboard layout (layout.tsx line 30)
  found: Root container is `flex h-dvh flex-col lg:flex-row`. Mobile header is h-16 flex-shrink-0. Main content is `flex-1 flex flex-col h-full overflow-hidden`.
  implication: On mobile, vertical space = 100dvh - 64px (mobile header). Children must fill this via flex.

- timestamp: 2026-02-08T00:02:00Z
  checked: Analyze page outer container (page.tsx line 336)
  found: `flex flex-col h-full overflow-x-hidden` - this is the page root. Header (line 338) is flex-shrink-0. Content area (line 404) is `flex flex-col-reverse lg:flex-row flex-1 overflow-hidden`.
  implication: flex-col-reverse means on mobile the map div renders visually ABOVE the left panel. flex-1 means content area takes remaining space.

- timestamp: 2026-02-08T00:03:00Z
  checked: Left panel in results mode (page.tsx line 406)
  found: Class includes `hidden lg:flex` when viewMode === 'results'. So on mobile, this panel is display:none.
  implication: Good - left panel is hidden on mobile in results mode. The map div should get all the flex-1 space.

- timestamp: 2026-02-08T00:04:00Z
  checked: Map container in results mode (page.tsx lines 656-659)
  found: Classes are `flex-1 relative bg-[#0d141c] overflow-hidden flex flex-col h-full min-h-0`
  implication: flex-1 should expand to fill, but h-full means 100% of parent. min-h-0 allows shrinking to 0. The combination in a flex-col-reverse context is fine since the sibling is hidden. However, the key issue is what's INSIDE.

- timestamp: 2026-02-08T00:05:00Z
  checked: Map inner wrapper (page.tsx lines 687-695)
  found: In results mode, map is wrapped in `<div className="flex-1 p-2 sm:p-4">` containing `<ResultsMap className="h-full" />`. Inside ResultsMap (ResultsMap.tsx line 104): `<div className={relative ${className}}>` which becomes `relative h-full`. Inside that (line 106): `<div className="w-full h-full rounded-lg ...">` containing `<GoogleMap>`.
  implication: The height chain is: flex-1 -> h-full -> relative h-full -> w-full h-full -> GoogleMap. This should work IF the flex-1 parent has a defined height.

- timestamp: 2026-02-08T00:06:00Z
  checked: ResultsSheet component (ResultsSheet.tsx lines 20-26)
  found: `fixed bottom-0 left-0 right-0 z-40` with height `min(450px, 55vh)` (collapsed) or `85vh` (expanded). Only shown on mobile (`lg:hidden` wrapper on page.tsx line 703).
  implication: CRITICAL - On iPhone SE (568px viewport height minus browser chrome ~480px usable), the sheet takes min(450px, 55vh) = min(450px, 264px) = 264px when collapsed. At 55vh it covers the bottom 55% of the viewport. When expanded (85vh), it covers 85% of the viewport.

- timestamp: 2026-02-08T00:07:00Z
  checked: Full height budget on iPhone SE 320x568
  found: |
    - Browser chrome eats ~85px -> usable viewport ~480px (dvh accounts for this)
    - Mobile header (layout.tsx): 64px
    - Page header (page.tsx, results mode): ~80-100px (py-3 + two lines of text + buttons wrapping)
    - Remaining for map: ~480 - 64 - 100 = ~316px
    - ResultsSheet (fixed, z-40): min(450px, 55vh) = min(450, ~264px) = ~264px from bottom
    - Map visible area: ~316px total map div, but sheet covers bottom ~264px of viewport
    - Net visible map: viewport height - header(64px) - page header(~100px) - sheet(~264px) = ~52px
  implication: The map technically has height (~316px) but the ResultsSheet overlays ~264px from the bottom, leaving only ~52px of map visible. On very small screens or with address bar, this could be even less or zero.

- timestamp: 2026-02-08T00:08:00Z
  checked: z-index stacking
  found: ResultsSheet z-40, page header z-30, map container has no z-index (defaults to auto/0). Score overlay in ResultsMap is absolutely positioned at top-3 left-3.
  implication: ResultsSheet (z-40) stacks above the map. The fixed positioning means it overlays the map area regardless of scroll state.

## Resolution

root_cause: |
  TWO compounding issues cause the map to be invisible/barely visible on mobile (iPhone SE 320px) in results mode:

  **Issue 1 - ResultsSheet covers nearly all visible map area:**
  The ResultsSheet is `position: fixed; bottom: 0; z-index: 40` with a default height of `min(450px, 55vh)`.
  On iPhone SE (568px viewport, ~480px usable with dvh), this sheet occupies ~264px from the bottom.
  After the mobile header (64px) and page header (~80-100px), only ~52px of map is visible above the sheet.
  That's barely a sliver - essentially invisible for practical use.

  **Issue 2 - Page header is taller on mobile in results mode:**
  The results mode header contains "Back to Search" and "Save Property" buttons that wrap on 320px width,
  potentially consuming even more vertical space (~100-120px), further squeezing the visible map area.

  The map container DOES have proper height (flex-1 fills remaining space, ~316px).
  The GoogleMap component renders correctly within it.
  But the fixed-position ResultsSheet covers most of it, leaving a nearly invisible strip.

fix: (not applied - diagnosis only)
verification: (not applicable)
files_changed: []
