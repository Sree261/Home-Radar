---
description: Execute all tasks in a phase sequentially
---

# GSD Execute Phase

Execute all tasks in a phase sequentially, with atomic git commits per task.

**Compatible with Claude Code GSD** - Reads same PLAN.md format, creates same SUMMARY.md.

## Arguments
- `<N>` - Phase number (required)
- `--gaps-only` - Execute only gap closure tasks (after verify-work creates fix plans)

## Process

### Step 1: Load Project State

```
Read .planning/STATE.md
Read .planning/ROADMAP.md
Read .planning/config.json (if exists)
```

If STATE.md missing → Error: "Project not initialized. Run /gsd-new-project first."

### Step 2: Validate Phase

```
Find phase directory: .planning/phases/{NN}-{phase-name}/
Read .planning/phases/{phase}/PLAN.md
```

If no PLAN.md → Error: "Phase not planned. Run /gsd-plan-phase {N} first."

### Step 3: Check for Existing Progress

```
Read .planning/phases/{phase}/SUMMARY.md if exists
Parse completed tasks from SUMMARY.md
```

If all tasks complete → "Phase already executed. Run /gsd-verify-work {N}"

### Step 4: Parse Tasks from PLAN.md

Extract all `<task>` elements from PLAN.md:
- Task ID
- Task name
- Files to modify
- Action instructions
- Verification criteria
- Done definition
- Type (auto/user/checkpoint)

If `--gaps-only`: Filter to only tasks with `gap_closure: true`

### Step 5: Present Execution Plan

```
## Phase {N}: {Name} — Executing

**Tasks:** {total} ({completed} complete, {remaining} remaining)

| # | Task | Status |
|---|------|--------|
| 1 | {name} | ✓ Complete |
| 2 | {name} | → In Progress |
| 3 | {name} | Pending |
...

Starting execution...
```

### Step 6: Execute Tasks Sequentially

For each incomplete task:

#### 6a. Announce Task
```
---
## Task {id}: {name}

**Files:** {files}
**Action:** {brief summary}
---
```

#### 6b. Execute Task

Follow the `<action>` instructions precisely:
- Create/modify specified files
- Follow implementation details exactly
- Handle errors gracefully

#### 6c. Verify Task

Run verification from `<verify>`:
- Execute specified commands
- Check expected outputs
- Confirm done criteria met

#### 6d. Commit Task

```bash
git add {files}
git commit -m "{type}({phase}-{task}): {task name}"
```

Commit message format:
- `feat(01-01):` for new features
- `fix(01-02):` for bug fixes
- `refactor(01-03):` for refactoring
- `docs(01-04):` for documentation
- `test(01-05):` for tests

#### 6e. Handle Checkpoints

If task type is `checkpoint` or `user`:
- Pause execution
- Present checkpoint details to user
- Wait for user response
- Continue or abort based on response

#### 6f. Report Progress

```
✓ Task {id}: {name} — Complete
  Files: {files modified}
  Commit: {commit hash}
```

### Step 7: Create SUMMARY.md

After all tasks complete, write `.planning/phases/{phase}/SUMMARY.md`:

```markdown
---
phase: {N}
name: {Phase Name}
status: executed
completed: {timestamp}
---

# Phase {N}: {Name} — Execution Summary

## Overview
- **Tasks:** {total} executed
- **Commits:** {count}
- **Duration:** {time if tracked}

## Tasks Completed

### Task 1: {name}
- **Files:** {files created/modified}
- **Commit:** {hash}
- **Notes:** {any deviations or issues}

### Task 2: {name}
...

## Key Files Created/Modified
- `{file1}` — {description}
- `{file2}` — {description}

## Issues Encountered
{Any problems and how they were resolved, or "None"}

## Self-Check
{PASSED or FAILED with details}
```

### Step 8: Update State

Update `.planning/STATE.md`:
```markdown
## Current Position
- **Phase:** {N} (Executed)
- **Last Action:** Completed phase {N} execution
```

Update `.planning/ROADMAP.md`:
```markdown
### Phase {N}: {Name}
**Status:** Executed
```

### Step 9: Git Commit Documentation

```bash
git add .planning/phases/{phase}/SUMMARY.md
git add .planning/STATE.md .planning/ROADMAP.md
git commit -m "docs(phase-{N}): complete phase execution"
```

### Step 10: Present Summary and Next Steps

```
## Phase {N}: {Name} — Execution Complete

**Tasks:** {count} executed
**Commits:** {count}

### What Was Built
{Brief summary of deliverables}

## Next Step
/gsd-verify-work {N}

Verify the features work as expected before moving on.
```

## Error Handling

### Task Fails
```
✗ Task {id}: {name} — Failed

**Error:** {description}
**Files Modified:** {list}

Options:
1. Retry this task
2. Skip and continue
3. Abort execution

Your choice?
```

### Verification Fails
```
⚠ Task {id}: {name} — Verification Failed

**Expected:** {from verify}
**Actual:** {what happened}

Options:
1. Mark as complete anyway
2. Retry task
3. Create fix task

Your choice?
```

## Resumption

If execution was interrupted:
- Re-run `/gsd-execute-phase {N}`
- Completed tasks (with commits) are skipped
- Resumes from first incomplete task

## Important Notes

- Each task gets its own atomic commit
- Follow task instructions precisely
- Verify each task before committing
- Report any deviations from plan
- Don't skip verification steps
