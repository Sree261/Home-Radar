# Phase 8 Research: UI Polish & Hamburger Refinements

## Goal
Refine hamburger menu positioning and landing page navbar responsiveness for consistent mobile UX.

## Requirements Analysis

### RESP-04: Hamburger on Left (Dashboard Pages)
- **Current State**: `DashboardLayout.tsx` places hamburger button on the **right side** (line 41-46) using `justify-between` layout
- **Required**: Move hamburger to **left side** on all dashboard pages (analyze, history, profile)
- **Fix**: Swap the order of logo and hamburger button in the mobile header flex container

### RESP-05: Hide Analyze Link on Analyze Page
- **Current State**: 
  - `Sidebar.tsx` has `navItems` array with "Search" link pointing to `/analyze`
  - This link is always visible regardless of current page
- **Required**: Hide "Analyze Location" / "Search" link when user is on `/analyze` page
- **Fix**: Add `usePathname()` check in Sidebar to conditionally filter out the analyze link

### RESP-06: Landing Page Navbar at 320px
- **Current State**: `Navbar.tsx` has logo and auth buttons in flex row
  - Logo: `gap-4` between icon and text "Home Radar"
  - Auth buttons: Login and "Get Started" in a `flex gap-3` container
- **Potential Issue**: At 320px viewport, the logo text + auth buttons may cause overflow or text masking
- **Fix**: 
  - Reduce gap between logo icon and text
  - Consider making auth buttons stack or shrink
  - Test at 320px to verify no overflow

## Technical Approach

### Task 1: Move Hamburger to Left Side
**File**: `src/app/(dashboard)/layout.tsx`

Change mobile header from:
```tsx
<div className="... flex items-center justify-between ...">
  <Link href="/analyze">Logo</Link>  // LEFT
  <button>Menu</button>              // RIGHT
</div>
```

To:
```tsx
<div className="... flex items-center justify-between ...">
  <div className="flex items-center gap-3">
    <button>Menu</button>              // LEFT (new position)
    <Link href="/analyze">Logo</Link>  // RIGHT of hamburger
  </div>
</div>
```

This swaps hamburger to the left while keeping the logo visible.

### Task 2: Conditionally Hide Analyze Link
**File**: `src/components/layout/Sidebar.tsx`

- `usePathname()` already imported on line 4
- Filter `navItems` before rendering:
```tsx
const pathname = usePathname();
const filteredNavItems = navItems.filter(item => {
  if (item.href === '/analyze' && pathname.startsWith('/analyze')) {
    return false; // hide Analyze link on analyze page
  }
  return true;
});
```

### Task 3: Fix Landing Navbar at 320px
**File**: `src/components/layout/Navbar.tsx`

- Reduce logo gap from `gap-4` to `gap-2`
- Ensure "Home Radar" text doesn't get clipped
- Consider responsive text sizing or button layouts
- Test at 320px to confirm no horizontal overflow

## Existing Patterns to Follow
- Use `usePathname()` pattern already in Sidebar.tsx
- Maintain 44px touch targets on all interactive elements
- Keep existing dark theme color scheme

## Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Moving hamburger may confuse existing users | UX consistency across apps (most apps have hamburger on left) |
| Filtering navItems may cause React key warnings | Use stable keys from navItems array |
| Navbar changes may break other viewport sizes | Test at multiple breakpoints |

## Open Questions
None - requirements are clear.
