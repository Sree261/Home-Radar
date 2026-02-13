---
description: Validate built features through conversational UAT
---

# GSD Verify Work

Validate built features through conversational user acceptance testing.

**Compatible with Claude Code GSD** - Creates same UAT.md and VERIFICATION.md formats.

## Arguments
- `[N]` - Phase number (optional, uses current phase if omitted)

## Process

### Step 1: Load Project State

```
Read .planning/STATE.md
Read .planning/ROADMAP.md
Read .planning/phases/{phase}/PLAN.md
Read .planning/phases/{phase}/SUMMARY.md
```

If SUMMARY.md missing → Error: "Phase not executed. Run /gsd-execute-phase {N} first."

### Step 2: Extract Testable Deliverables

From PLAN.md and SUMMARY.md, identify:
- Features that can be tested
- Expected behaviors
- User-facing functionality

Create test checklist:
```markdown
## Verification Checklist

1. {Feature 1} — {How to test it}
2. {Feature 2} — {How to test it}
...
```

### Step 3: Run Automated Verifications

Execute any automated checks:
- Run test suites if they exist
- Check build passes
- Verify files exist
- Run linting if configured

Report results:
```
## Automated Verification

✓ Build passes
✓ Tests pass (X/Y)
✓ Required files exist
⚠ Linting: 2 warnings
```

### Step 4: Interactive User Testing

Present one test at a time to the user:

```
## Test 1: {Feature Name}

**What to test:** {Description}
**How to test:** {Steps}
**Expected result:** {What should happen}

---

Does this work correctly?
- "yes" or "pass" — Mark as passed
- "no" or describe the issue — Mark as failed with details
```

Wait for user response before proceeding to next test.

### Step 5: Handle Failed Tests

For each failed test:

1. **Diagnose the Issue:**
   - What's the expected behavior?
   - What's actually happening?
   - What could cause this?

2. **Analyze Root Cause:**
   - Check relevant code
   - Identify the problem
   - Determine fix approach

3. **Create Fix Plan:**
   - Add gap closure task to PLAN.md
   - Mark with `gap_closure: true`

```
## Issue Found: {Test Name}

**Problem:** {Description}
**Root Cause:** {Analysis}
**Fix:** {Proposed solution}

Created gap closure task in PLAN.md.
```

### Step 6: Create VERIFICATION.md

Write `.planning/phases/{phase}/VERIFICATION.md`:

```markdown
---
phase: {N}
name: {Phase Name}
status: {passed | gaps_found | human_needed}
verified: {timestamp}
---

# Phase {N}: {Name} — Verification Report

## Summary
- **Automated Tests:** {X/Y passed}
- **Manual Tests:** {X/Y passed}
- **Overall Status:** {PASSED | GAPS FOUND}

## Automated Verification
| Check | Status | Notes |
|-------|--------|-------|
| Build | ✓ | |
| Tests | ✓ | 15/15 passed |
| Lint | ⚠ | 2 warnings |

## Manual Verification
| Feature | Status | Notes |
|---------|--------|-------|
| {Feature 1} | ✓ | Works as expected |
| {Feature 2} | ✗ | {Issue description} |

## Gaps Found
{If any tests failed}

### Gap 1: {Issue Name}
- **Test:** {Which test failed}
- **Expected:** {Expected behavior}
- **Actual:** {What happened}
- **Root Cause:** {Analysis}
- **Fix Plan:** Task added to PLAN.md

## Recommendations
{Any suggestions for improvement}
```

### Step 7: Create UAT.md (if interactive tests done)

Write `.planning/phases/{phase}/UAT.md`:

```markdown
# Phase {N}: User Acceptance Testing

## Session
- **Date:** {timestamp}
- **Phase:** {N} - {Name}

## Test Results

### Test 1: {Feature}
- **Result:** PASS
- **Notes:** {User feedback}

### Test 2: {Feature}
- **Result:** FAIL
- **Issue:** {Description}
- **User Feedback:** {What they said}

## Summary
- **Passed:** X
- **Failed:** Y
- **Skipped:** Z
```

### Step 8: Update State

Update `.planning/STATE.md`:
```markdown
## Current Position
- **Phase:** {N} (Verified)
- **Last Action:** Completed verification for Phase {N}
```

If all tests passed, update `.planning/ROADMAP.md`:
```markdown
### Phase {N}: {Name}
**Status:** Complete
**Completed:** {date}
```

### Step 9: Git Commit

```bash
git add .planning/phases/{phase}/VERIFICATION.md
git add .planning/phases/{phase}/UAT.md
git add .planning/STATE.md .planning/ROADMAP.md
git commit -m "docs(phase-{N}): verification complete"
```

### Step 10: Present Results and Next Steps

**If all passed:**
```
## Phase {N}: {Name} — Verified ✓

All tests passed!

## Next Step
/gsd-plan-phase {N+1}

Or check overall progress:
/gsd-progress
```

**If gaps found:**
```
## Phase {N}: {Name} — Gaps Found

**Passed:** X/{total}
**Failed:** Y/{total}

Gap closure tasks have been added to PLAN.md.

## Next Step
/gsd-execute-phase {N} --gaps-only

This will execute only the fix tasks.
```

## Important Notes

- Test one feature at a time
- Wait for user confirmation
- Document all issues clearly
- Create actionable fix plans
- Don't mark phase complete if gaps exist
