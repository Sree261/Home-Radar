# Phase 1: Responsive Shell - Research

**Researched:** 2026-02-05
**Domain:** Responsive Web Design with Next.js 16 & Tailwind CSS 4
**Confidence:** HIGH

## Summary

This phase focuses on making the Home Radar application shell (sidebar, navbar, layout wrapper) fully responsive across mobile and desktop viewports using Next.js 16.1.4 and Tailwind CSS 4.1.18. The current implementation already has a foundation for responsive behavior with a slide-out mobile sidebar, but needs refinement to meet WCAG accessibility standards and ensure consistent touch target sizing and typography scaling.

Tailwind CSS 4 introduces a CSS-first architecture using native CSS variables (`@theme` blocks) instead of JavaScript configuration, making responsive design more performant and maintainable. The framework's mobile-first breakpoint system (sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px) remains unchanged, but the way you customize them has shifted to CSS theme variables.

For navigation patterns, research shows that bottom tab bars outperform hamburger menus (40% faster task completion in user testing) for app-like experiences with 3-5 primary actions. However, the current dashboard implementation with a slide-out sidebar is appropriate for browse-heavy applications with complex navigation hierarchies. The key is ensuring the mobile implementation meets WCAG 2.5.8 touch target requirements (minimum 44×44px) and provides smooth animations without layout thrashing.

**Primary recommendation:** Use Tailwind CSS 4's native responsive utilities and CSS theme variables for breakpoints, ensure all interactive elements meet 44×44px touch targets, implement fluid typography using the CSS `clamp()` function, and leverage CSS-driven responsive layouts to avoid Next.js hydration mismatches.

## Standard Stack

The established libraries/tools for responsive design in this stack:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Tailwind CSS | 4.1.18 | Utility-first CSS framework with responsive utilities | Industry standard for responsive design, mobile-first breakpoint system, now with CSS-first architecture in v4 |
| Next.js | 16.1.4 | React framework with App Router | Built-in SSR/SSG support, prevents layout shift, official React 19.2 support |
| React | 19.2.3 | UI library | Required by Next.js, provides hooks for responsive behavior |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| CSS `clamp()` | Native | Fluid typography and spacing | Automatic scaling between min/max values across viewports |
| CSS custom properties | Native | Theme tokens and breakpoints | Required for Tailwind CSS 4 configuration |
| CSS `dvh` units | Native | Dynamic viewport height | Solving iOS Safari viewport issues (93.8% browser support) |
| Container Queries | Native (Tailwind 4) | Component-based responsive design | When components need to respond to container size vs viewport |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS-only responsive | Framer Motion animations | Adds 50KB+ bundle size, can cause hydration issues with Next.js SSR |
| Hamburger sidebar | Bottom tab bar | Better for 3-5 primary actions, but current app has complex hierarchy (Search, History, Settings) |
| Tailwind utilities | Media queries in CSS | More verbose, loses IntelliSense, harder to maintain design tokens |
| CSS breakpoints | JavaScript matchMedia | Causes hydration mismatches in Next.js, requires client-side-only rendering |

**Installation:**
```bash
# Already installed in project
npm list tailwindcss next react
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   └── layout/              # Responsive layout components
│       ├── Sidebar.tsx      # Mobile slide-out + desktop static
│       ├── Navbar.tsx       # Responsive header/navbar
│       └── MobileNav.tsx    # Mobile-specific navigation (if needed)
├── app/
│   ├── layout.tsx           # Root layout (client component "use client")
│   └── (dashboard)/
│       └── layout.tsx       # Dashboard shell (already responsive)
└── styles/
    └── globals.css          # Tailwind theme, custom CSS variables
```

### Pattern 1: Mobile-First Responsive Classes

**What:** Start with mobile styles (unprefixed), then add breakpoint prefixes for larger screens.

**When to use:** All responsive styling. This is Tailwind's default approach.

**Example:**
```tsx
// Mobile: stacked, full width buttons
// Desktop (lg+): side-by-side, auto width
<div className="flex flex-col lg:flex-row gap-4">
  <button className="w-full lg:w-auto px-6 py-3">Action</button>
</div>
```

**Why it works:** Tailwind applies unprefixed utilities to all screen sizes, prefixed utilities (like `lg:`) apply at that breakpoint and above.

### Pattern 2: Slide-Out Sidebar with CSS Transitions

**What:** Use fixed positioning, transform for slide animation, and overlay backdrop for mobile.

**When to use:** Complex navigation with multiple sections (like Settings, User info, multiple nav items).

**Example:**
```tsx
// Source: Current implementation in Sidebar.tsx
<aside className={`
  fixed inset-y-0 left-0 z-50 w-64
  bg-[#111a22] border-r border-[#233648]
  flex flex-col
  transition-transform duration-300
  lg:translate-x-0 lg:static lg:inset-auto
  ${isOpen ? "translate-x-0" : "-translate-x-full"}
`}>
  {/* Content */}
</aside>
```

**Performance note:** Use `transform` (GPU-accelerated) instead of `margin` or `left` for animations. Keep transitions under 300ms for perceived responsiveness.

### Pattern 3: Accessible Touch Targets

**What:** Ensure all interactive elements are minimum 44×44px on mobile.

**When to use:** All buttons, links, form controls across the application.

**Example:**
```tsx
// Minimum 44px height/width for touch targets
<button className="
  min-w-[44px] min-h-[44px]
  px-4 py-3
  flex items-center justify-center
">
  <span className="material-symbols-outlined">menu</span>
</button>
```

**WCAG 2.5.8 (Level AA):** Minimum 24×24px CSS pixels; best practice is 44×44px (AAA level from WCAG 2.1).

### Pattern 4: Fluid Typography with CSS clamp()

**What:** Typography that scales smoothly between viewport sizes without discrete jumps.

**When to use:** Headings, body text, and UI labels that should scale proportionally across devices.

**Example:**
```css
/* In globals.css @theme block */
@theme {
  --font-size-base: clamp(0.875rem, 0.8rem + 0.4vw, 1rem);
  --font-size-lg: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  --font-size-xl: clamp(1.125rem, 1rem + 0.625vw, 1.5rem);
  --font-size-2xl: clamp(1.25rem, 1.1rem + 0.75vw, 2rem);
}
```

Then use in components:
```tsx
<h1 className="text-2xl">Property Analysis</h1> {/* Scales 1.25rem → 2rem */}
```

### Pattern 5: Avoiding Hydration Mismatches

**What:** Use CSS-only responsive patterns; avoid rendering different components based on window.matchMedia on server vs client.

**When to use:** Always. Next.js App Router SSR requires server/client HTML to match.

**Example:**
```tsx
// ❌ DON'T: Causes hydration mismatch
const isMobile = useMediaQuery('(max-width: 768px)');
return isMobile ? <MobileNav /> : <DesktopNav />;

// ✅ DO: Use CSS to hide/show
return (
  <>
    <nav className="block lg:hidden"><MobileNav /></nav>
    <nav className="hidden lg:block"><DesktopNav /></nav>
  </>
);
```

### Pattern 6: Safe Viewport Height on Mobile

**What:** Use `dvh` (dynamic viewport height) instead of `vh` to account for iOS Safari's dynamic address bar.

**When to use:** Full-height layouts, especially on mobile.

**Example:**
```tsx
// Current implementation uses h-screen which compiles to h-full or min-h-screen
// For explicit viewport handling:
<div className="h-[100dvh] lg:h-screen">
  {/* Full height on mobile (accounts for address bar), screen on desktop */}
</div>
```

**Browser support:** 93.8% (as of 2026), with fallback to `100vh`.

### Anti-Patterns to Avoid

- **Designing desktop-first then shrinking:** Start mobile, expand to desktop. Shrinking complex layouts causes cramped, unusable mobile UIs.
- **Using JavaScript for responsive layouts:** Causes hydration errors in Next.js SSR. Use CSS media queries and Tailwind breakpoints instead.
- **Tiny touch targets (<44px):** Users abandon sites with hard-to-tap buttons. 53% of mobile users leave if interaction is frustrating.
- **Fixed `vh` units on mobile:** iOS Safari's address bar causes layout shifts. Use `dvh` or CSS `calc()` with safe area insets.
- **Animating margin/left for sidebars:** Causes layout thrashing. Use `transform: translateX()` for GPU acceleration.
- **Different DOM trees for mobile/desktop:** Next.js will hydrate incorrectly. Render the same DOM, use CSS `hidden/block` utilities to show/hide.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Responsive breakpoints | Custom matchMedia hooks | Tailwind CSS breakpoint prefixes | Tailwind handles all viewport sizes, prevents hydration errors, provides IntelliSense |
| Fluid typography | Manual media query font sizes | CSS `clamp()` or Fluid Tailwind plugin | Clamp scales automatically, WCAG compliant, reduces CSS bloat |
| Touch target detection | Custom touch event handling | CSS `min-w-[44px] min-h-[44px]` | Simple, declarative, works with keyboard and mouse too |
| Mobile viewport fix | Custom JS viewport listeners | CSS `dvh` units (dynamic viewport height) | Native CSS solution, 93.8% browser support, no JS needed |
| Sidebar animations | Custom useState + JS animation | CSS `transition-transform` + Tailwind | GPU-accelerated, simpler state management, works without JS enabled |
| Container-based responsive | Custom ResizeObserver | Tailwind Container Queries (`@container`) | Built into Tailwind 4, declarative, works with SSR |

**Key insight:** Responsive design has shifted from JavaScript-driven to CSS-native. Modern CSS (container queries, `clamp()`, `dvh`) handles 95% of responsive needs without runtime JS, which is critical for Next.js SSR/SSG where JavaScript isn't guaranteed to run before first render.

## Common Pitfalls

### Pitfall 1: Hydration Mismatch from Client-Only Responsive Checks

**What goes wrong:** Using `window.matchMedia()` or screen size hooks to conditionally render components causes Next.js to render one thing on the server and another on the client, throwing hydration errors.

**Why it happens:** The server doesn't have access to viewport dimensions, so it guesses. Even if it guesses correctly, React will detect a mismatch between the server HTML and client-side render.

**How to avoid:**
- Use CSS `hidden/block` utilities to show/hide components based on breakpoints.
- Render both mobile and desktop versions in the DOM, let CSS control visibility.
- If you MUST use JS (e.g., for complex behavior), render a neutral baseline first, then swap after `useEffect` runs on client.

**Warning signs:**
- Errors: "Text content does not match server-rendered HTML"
- "Hydration failed because the initial UI does not match"
- Seeing a flash of wrong content on page load

**Example:**
```tsx
// ❌ Causes hydration error
const [isMobile, setIsMobile] = useState(false);
useEffect(() => {
  setIsMobile(window.innerWidth < 768);
}, []);
return isMobile ? <MobileLayout /> : <DesktopLayout />;

// ✅ Correct approach
return (
  <>
    <div className="lg:hidden"><MobileLayout /></div>
    <div className="hidden lg:block"><DesktopLayout /></div>
  </>
);
```

### Pitfall 2: Touch Targets Smaller Than 44px

**What goes wrong:** Buttons, links, and controls too small to tap reliably on mobile. Users miss taps, get frustrated, abandon the app.

**Why it happens:** Designing with mouse cursor in mind (1px precision) instead of finger touch (~40-50px contact area).

**How to avoid:**
- Audit all interactive elements: buttons, links, form inputs, icon buttons, nav items.
- Apply `min-w-[44px] min-h-[44px]` to all clickable elements.
- Add padding to text links in paragraphs to increase tap area without changing visual size.
- Test on real devices, not just browser dev tools.

**Warning signs:**
- Users complaining about "hard to click" or "accidental taps"
- High bounce rate on mobile vs desktop
- Analytics showing high click error rates on mobile

**WCAG Standard:** Level AA requires 24×24px minimum (WCAG 2.5.8), but best practice and Level AAA require 44×44px (WCAG 2.1 2.5.5).

### Pitfall 3: Using Fixed `vh` on Mobile Safari

**What goes wrong:** On iOS Safari, `100vh` includes the address bar area, so content gets cut off or requires scrolling when the address bar is visible.

**Why it happens:** Safari calculates `vh` based on maximum viewport (with address bar hidden), but the address bar takes up space when visible.

**How to avoid:**
- Use `dvh` (dynamic viewport height) instead: `h-[100dvh]`
- Fallback: `min-h-screen` which Tailwind handles gracefully
- For complex cases, use `env(safe-area-inset-bottom)` for iOS notch/home indicator

**Warning signs:**
- Mobile users reporting "cut off" footer or bottom buttons
- Content hidden behind iOS Safari UI chrome
- Scrollbars appearing unexpectedly on mobile

**Modern solution:** CSS `dvh` units have 93.8% browser support as of 2026. Safe to use with `vh` fallback.

### Pitfall 4: Animating Layout Properties

**What goes wrong:** Animating `margin`, `left`, `width`, or `height` causes layout recalculation on every frame, resulting in janky 30fps animations instead of smooth 60fps.

**Why it happens:** Layout properties trigger reflow (recalculate positions of all elements), which is expensive. Transform properties use GPU compositing.

**How to avoid:**
- Sidebar slide-out: Use `transform: translateX()` instead of `left` or `margin-left`
- Expand/collapse: Use `max-height` with overflow, or `scale` transform
- Keep transitions under 300ms for perceived responsiveness
- Add `will-change: transform` for frequently animated elements (but remove after animation)

**Warning signs:**
- Janky, stuttering animations on mobile
- DevTools Performance tab showing Layout/Reflow warnings
- Animation feels "heavy" or slow

**Correct pattern:**
```css
/* ❌ Causes layout thrashing */
.sidebar { transition: margin-left 300ms; }
.sidebar-open { margin-left: 0; }

/* ✅ GPU-accelerated, smooth */
.sidebar { transition: transform 300ms; transform: translateX(-100%); }
.sidebar-open { transform: translateX(0); }
```

### Pitfall 5: Desktop-First Design Approach

**What goes wrong:** Starting with complex desktop layouts and trying to "squeeze" them into mobile results in cramped, unusable interfaces with poor information hierarchy.

**Why it happens:** Many designers/developers still work primarily on desktop and treat mobile as an afterthought.

**How to avoid:**
- Follow Tailwind's mobile-first philosophy: design for smallest screen first
- Prioritize 3-5 core actions for mobile, progressively enhance for desktop
- Test on real mobile devices early and often
- Use mobile analytics to identify which features users actually need on mobile

**Warning signs:**
- Mobile users have much higher bounce rate than desktop
- Complaints about "too much information" or "cluttered" mobile UI
- Google Search Console flagging mobile usability issues
- 53% of mobile users abandon sites that feel overwhelming or load slowly

**Design principle:** Mobile is not a "scaled down" desktop experience. It's a different context (on-the-go, limited attention, touch input, smaller screen).

### Pitfall 6: Inconsistent Spacing Across Breakpoints

**What goes wrong:** Padding and margins that look good on desktop feel cramped on mobile, or generous mobile spacing looks excessive on desktop.

**Why it happens:** Using fixed spacing values (e.g., `p-6`) across all breakpoints instead of scaling proportionally.

**How to avoid:**
- Use responsive spacing: `p-4 md:p-6 lg:p-8`
- Consider fluid spacing with `clamp()` for automatic scaling
- Mobile typically needs less padding (limited screen real estate) but more gap between interactive elements
- Test on real devices at actual sizes (don't rely on browser zoom)

**Warning signs:**
- Content feels "squished" on mobile
- Excessive whitespace on desktop
- Touch targets too close together on mobile

**Example:**
```tsx
// ❌ Same spacing everywhere
<div className="p-8 gap-6">

// ✅ Responsive spacing
<div className="p-4 md:p-6 lg:p-8 gap-4 md:gap-6">
```

## Code Examples

Verified patterns from official sources:

### Responsive Sidebar (Mobile Slide-Out, Desktop Static)
```tsx
// Source: Current implementation in Sidebar.tsx (verified pattern)
interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  return (
    <>
      {/* Overlay backdrop - mobile only */}
      <div
        className={`
          fixed inset-0 bg-black/50 backdrop-blur-sm z-40
          lg:hidden
          transition-opacity duration-300
          ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
        `}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64
        bg-[#111a22] border-r border-[#233648]
        flex flex-col
        transition-transform duration-300
        lg:translate-x-0 lg:static lg:inset-auto
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        {/* Close button - mobile only */}
        <button
          onClick={onClose}
          className="lg:hidden text-slate-400 hover:text-white min-w-[44px] min-h-[44px]"
          aria-label="Close menu"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        {/* Navigation content */}
        <nav className="flex-1 overflow-y-auto">
          {/* Nav items */}
        </nav>
      </aside>
    </>
  );
}
```

### Responsive Dashboard Layout
```tsx
// Source: Current implementation in (dashboard)/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#101922] flex-col lg:flex-row">
      {/* Mobile header - hidden on desktop */}
      <div className="lg:hidden h-16 bg-[#111a22] border-b border-[#233648] flex items-center justify-between px-4">
        <h2 className="text-base font-bold text-white">Home Radar</h2>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="text-white p-1 min-w-[44px] min-h-[44px]"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {/* Sidebar (responsive) */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
```

### Touch Target Sizing for Icon Buttons
```tsx
// WCAG 2.5.8 compliant touch targets
<button
  className="
    min-w-[44px] min-h-[44px]
    flex items-center justify-center
    text-white rounded-lg
    hover:bg-[#233648]
    transition-colors
  "
  aria-label="Settings"
>
  <span className="material-symbols-outlined text-xl">settings</span>
</button>
```

### Fluid Typography Setup
```css
/* In globals.css - Tailwind CSS 4 @theme syntax */
@import "tailwindcss";

@theme {
  /* Fluid font sizes using clamp() */
  --font-size-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);
  --font-size-sm: clamp(0.875rem, 0.8rem + 0.375vw, 1rem);
  --font-size-base: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  --font-size-lg: clamp(1.125rem, 1rem + 0.625vw, 1.5rem);
  --font-size-xl: clamp(1.25rem, 1.1rem + 0.75vw, 1.875rem);
  --font-size-2xl: clamp(1.5rem, 1.3rem + 1vw, 2.5rem);

  /* Responsive spacing */
  --spacing-xs: clamp(0.5rem, 0.4rem + 0.5vw, 0.75rem);
  --spacing-sm: clamp(0.75rem, 0.6rem + 0.75vw, 1rem);
  --spacing-md: clamp(1rem, 0.8rem + 1vw, 1.5rem);
  --spacing-lg: clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem);
}
```

Then use in components:
```tsx
<h1 className="text-2xl font-bold">Property Analysis</h1>
<p className="text-base text-[#92adc9] mt-4">Find your perfect location</p>
```

### Container Queries for Card Components
```tsx
// Source: Tailwind CSS 4 Container Queries documentation
<div className="@container">
  <div className="grid @md:grid-cols-2 @lg:grid-cols-3 gap-4">
    {/* Cards respond to container size, not viewport */}
    <Card />
  </div>
</div>
```

This allows the card grid to adapt based on available space in the container, not the entire viewport. Useful for reusable components that might be placed in sidebars, modals, or full-width layouts.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Tailwind JavaScript config | CSS theme variables (`@theme`) | Tailwind v4 (2024) | Faster builds, better HMR, native CSS parsing, smaller runtime |
| `vh` units for mobile | `dvh` (dynamic viewport height) | CSS spec 2022, 93.8% support by 2026 | Fixes iOS Safari address bar issues without JavaScript |
| Media query breakpoints | Container queries (`@container`) | Native CSS 2023, Tailwind v4 built-in | Component-based responsive design, better reusability |
| JavaScript matchMedia for responsive | CSS-only with Tailwind breakpoints | Next.js App Router (2023+) | Prevents hydration errors, works with SSR/SSG |
| Separate mobile/desktop components | Same component, CSS visibility | React Server Components (2023+) | Avoids hydration mismatches, simpler state management |
| Fixed typography sizes per breakpoint | `clamp()` for fluid scaling | Widespread adoption 2023-2026 | Smoother responsive experience, less CSS, WCAG compliant |
| 24px touch targets (WCAG 2.5.8) | 44px recommended (WCAG 2.1 AAA) | WCAG 2.2 (2023) strengthened | Better mobile UX, fewer tap errors, accessibility compliance |

**Deprecated/outdated:**
- **Tailwind v3 `tailwind.config.js` screens:** Replaced by `@theme { --breakpoint-* }` in CSS for Tailwind v4
- **Fixed `vh` for full-height mobile:** Use `dvh` or `svh` (small viewport height) instead
- **Framer Motion for simple slide animations:** CSS transitions are faster, lighter, and SSR-friendly
- **`-webkit-fill-available` hack for mobile vh:** Replaced by standardized `dvh` units
- **Manual `@media (max-width)` queries:** Use Tailwind's `max-*` variants: `max-md:hidden`

## Open Questions

Things that couldn't be fully resolved:

1. **Bottom Navigation Alternative for Mobile**
   - What we know: Research shows bottom tab bars outperform hamburger menus by 40% for 3-5 primary actions
   - What's unclear: Whether the current slide-out sidebar is optimal for the app's navigation complexity (Search, History, Settings, User profile)
   - Recommendation: Validate current hamburger approach in Phase 1, consider A/B testing bottom nav in future phase if user research indicates navigation friction

2. **Fluid Tailwind Plugin vs Manual clamp()**
   - What we know: Fluid Tailwind plugin (fluid.tw) provides a `~` modifier for automatic clamp() generation, but adds a dependency
   - What's unclear: Whether the abstraction is worth the added dependency for this project's scale
   - Recommendation: Start with manual `clamp()` in CSS theme variables (Phase 1). If we need many fluid utilities, revisit the plugin in Phase 2+

3. **Touch Target Exceptions for Inline Links**
   - What we know: WCAG allows inline text links (within paragraphs) to be smaller than 44×44px
   - What's unclear: How to handle links in the results panel descriptions or property cards on mobile
   - Recommendation: Ensure standalone buttons/controls meet 44×44px. For inline links, add padding to increase tap area without changing visual size: `py-2 -my-2`

4. **Custom Breakpoint for Tablet Portrait**
   - What we know: Standard breakpoints are 640px (sm), 768px (md), 1024px (lg)
   - What's unclear: Whether we need a custom breakpoint for iPad portrait (810px) to better optimize the analyze page map + sidebar layout
   - Recommendation: Use default breakpoints in Phase 1. If analytics/testing shows significant iPad traffic with suboptimal layout, add custom breakpoint in Phase 2

## Sources

### Primary (HIGH confidence)
- [Tailwind CSS Responsive Design Documentation](https://tailwindcss.com/docs/responsive-design) - Official docs on breakpoints, mobile-first approach, Tailwind v4 customization
- [WCAG 2.5.5 Target Size (AAA)](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html) - Official W3C specification for 44×44px touch targets
- [Tailwind CSS Best Practices 2025-2026](https://www.frontendtools.tech/blog/tailwind-css-best-practices-design-system-patterns) - Design tokens, typography, responsive patterns
- [Next.js 16 Release Notes](https://nextjs.org/blog/next-16) - App Router, React 19.2 support, performance improvements
- [Fluid for Tailwind CSS](https://fluid.tw/) - Official plugin documentation for fluid responsive utilities

### Secondary (MEDIUM confidence)
- [Mobile Navigation UX Best Practices 2026](https://www.designstudiouiux.com/blog/mobile-navigation-ux/) - Research on bottom nav vs hamburger (40% faster completion with bottom tabs)
- [Mobile Navigation Patterns and Best Practices](https://www.nngroup.com/articles/mobile-navigation-patterns/) - Nielsen Norman Group research on mobile navigation
- [Understanding Mobile Viewport Units](https://medium.com/@tharunbalaji110/understanding-mobile-viewport-units-a-complete-guide-to-svh-lvh-and-dvh-0c905d96e21a) - Guide to dvh, svh, lvh units
- [Responsive Design Common Mistakes 2026](https://www.adicator.com/post/responsive-design-best-practices) - Mobile-first imperative, pitfalls to avoid
- [Sidebar Animation Performance](https://www.joshuawootonn.com/sidebar-animation-performance) - Why transform is faster than margin/left

### Tertiary (LOW confidence)
- [Next.js Hydration Errors in 2026](https://medium.com/@blogs-world/next-js-hydration-errors-in-2026-the-real-causes-fixes-and-prevention-checklist-4a8304d53702) - Community guide to avoiding hydration issues
- [Tailwind Container Queries Guide](https://tailkits.com/blog/tailwind-container-queries/) - Container query patterns with Tailwind

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** - Verified from official Tailwind and Next.js documentation, current versions confirmed from package.json
- Architecture: **HIGH** - Patterns verified from Tailwind official docs, WCAG specs, and current codebase implementation
- Pitfalls: **MEDIUM-HIGH** - Hydration and touch target issues verified from official sources; animation performance from community research but widely accepted

**Research date:** 2026-02-05
**Valid until:** ~60 days (stable technologies, but Tailwind/Next.js update frequently)

**Codebase verification:**
- ✅ Tailwind CSS 4.1.18 confirmed (package.json)
- ✅ Next.js 16.1.4 confirmed (package.json)
- ✅ Current sidebar implementation already uses transform-based animation (Sidebar.tsx)
- ✅ Current dashboard layout has mobile header + responsive sidebar (layout.tsx)
- ✅ CSS theme variables already in use (globals.css @theme block)
- ⚠️ Touch targets need audit (some icon buttons may be <44px)
- ⚠️ Fluid typography not yet implemented (fixed sizes across breakpoints)
- ⚠️ No use of dvh units yet (h-screen may cause issues on mobile Safari)
