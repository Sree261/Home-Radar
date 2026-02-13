# SUMMARY.md Template

Use this structure when creating `.planning/phases/{phase}/SUMMARY.md`:

```markdown
---
phase: {N}
name: {Phase Name}
status: executed
completed: {YYYY-MM-DD HH:MM}
---

# Phase {N}: {Name} — Execution Summary

## Overview
- **Tasks Completed:** {X}/{total}
- **Commits:** {count}
- **Files Changed:** {count}

## Tasks Completed

### Task 1: {Name}
- **Status:** ✓ Complete
- **Files:** 
  - `{file1}` (created/modified)
  - `{file2}` (created/modified)
- **Commit:** `{hash}` - {message}
- **Notes:** {Any deviations or observations}

### Task 2: {Name}
- **Status:** ✓ Complete
- **Files:** `{files}`
- **Commit:** `{hash}` - {message}
- **Notes:** {Notes}

### Task 3: {Name}
- **Status:** ⚠ Partial
- **Files:** `{files}`
- **Commit:** `{hash}` - {message}
- **Issues:** {What didn't work}
- **Workaround:** {How it was handled}

## Key Deliverables

| Deliverable | Location | Status |
|-------------|----------|--------|
| {Feature/File} | `{path}` | ✓ |
| {Feature/File} | `{path}` | ✓ |

## Decisions Made
- {Decision 1 and reasoning}
- {Decision 2 and reasoning}

## Deviations from Plan
{Any changes from original plan, or "None - executed as planned"}

## Issues Encountered
{Problems hit and how resolved, or "None"}

## Dependencies Added
{New packages/libraries, or "None"}

## Self-Check

### Automated Verification
- [ ] Build passes
- [ ] Tests pass
- [ ] Lint clean

### Manual Verification Needed
- [ ] {Item 1}
- [ ] {Item 2}

**Status:** {PASSED | NEEDS_REVIEW | FAILED}
```

## Guidelines

### Task Status
- ✓ Complete - Task done as planned
- ⚠ Partial - Partially done or with issues
- ✗ Failed - Could not complete
- ⊘ Skipped - Intentionally skipped

### File Changes
- Note if created or modified
- List all significant files
- Don't list generated files

### Commits
- Include short hash
- Include commit message
- Link tasks to commits

### Decisions
- Document non-obvious choices
- Include reasoning
- These inform future phases

### Issues
- What went wrong
- How it was fixed
- Impact on timeline/scope

### Self-Check
Use to verify execution quality:
- Automated checks first
- Manual checks for user-facing features
- Clear PASSED/FAILED status
