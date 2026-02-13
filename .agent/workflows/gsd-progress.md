---
description: Check project progress and route to next action
---

# GSD Progress

Check project progress, summarize status, and suggest next action.

**Compatible with Claude Code GSD** - Reads same `.planning/` structure.

## Process

### Step 1: Load Project State

```
Read .planning/STATE.md
Read .planning/ROADMAP.md
Read .planning/REQUIREMENTS.md
```

If files missing → Error: "Project not initialized. Run /gsd-new-project first."

### Step 2: Analyze Current State

Parse from STATE.md:
- Current milestone
- Current phase
- Last action
- Any blockers

Parse from ROADMAP.md:
- All phases and their statuses
- Phase goals

### Step 3: Scan Phase Directories

```
List .planning/phases/*/
For each phase directory, check for:
- CONTEXT.md (discussed)
- RESEARCH.md (researched)
- PLAN.md (planned)
- SUMMARY.md (executed)
- VERIFICATION.md (verified)
```

Build status for each phase:
- **Not Started** - No phase directory
- **Discussed** - Has CONTEXT.md
- **Planned** - Has PLAN.md
- **Executed** - Has SUMMARY.md
- **Verified** - Has VERIFICATION.md with status: passed
- **Has Gaps** - Has VERIFICATION.md with status: gaps_found

### Step 4: Calculate Progress

```
Total phases: X
Completed: Y
In progress: Z
Not started: W

Progress: Y/X (percentage)
```

### Step 5: Present Progress Report

```
## Project Progress

**Milestone:** v1.0
**Progress:** {Y}/{X} phases complete ({percentage}%)

| Phase | Name | Status | Goal |
|-------|------|--------|------|
| 1 | {name} | ✓ Complete | {goal} |
| 2 | {name} | → Executing | {goal} |
| 3 | {name} | Planned | {goal} |
| 4 | {name} | Not Started | {goal} |

### Current Position
{From STATE.md - what was last done}

### Blockers
{Any blockers from STATE.md, or "None"}
```

### Step 6: Determine Next Action

Based on current state, suggest next step:

**Route A: Phase needs planning**
```
## Next Step
/gsd-plan-phase {N}

Phase {N} hasn't been planned yet.
```

**Route B: Phase planned, needs execution**
```
## Next Step
/gsd-execute-phase {N}

Phase {N} is planned and ready to execute.
```

**Route C: Phase executed, needs verification**
```
## Next Step
/gsd-verify-work {N}

Phase {N} has been executed. Verify it works correctly.
```

**Route D: Phase has gaps**
```
## Next Step
/gsd-execute-phase {N} --gaps-only

Phase {N} has verification gaps. Execute the fix tasks.
```

**Route E: Phase complete, more phases remain**
```
## Next Step
/gsd-plan-phase {N+1}

Phase {N} is complete. Start planning the next phase.
```

**Route F: All phases complete**
```
## Milestone Complete! 🎉

All {X} phases are verified and complete.

Next steps:
- Review overall deliverables
- Consider next milestone
- Archive or ship!
```

### Step 7: Show Recent Activity (Optional)

If git is initialized, show recent commits:

```bash
git log --oneline -5 --all
```

```
### Recent Activity
- abc123 feat(02-03): add user authentication
- def456 feat(02-02): create login form
- ghi789 feat(02-01): setup auth routes
```

## Output Format

The full progress report should look like:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Project: {Name}

**Milestone:** v1.0
**Progress:** ████████░░ 80% (4/5 phases)

| # | Phase | Status |
|---|-------|--------|
| 1 | Project Setup | ✓ Complete |
| 2 | Core Features | ✓ Complete |
| 3 | User Auth | ✓ Complete |
| 4 | Dashboard | → In Progress |
| 5 | Polish | Not Started |

### Current: Phase 4 - Dashboard
**Status:** Executed, awaiting verification
**Last Action:** Completed task execution

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Next Step

`/gsd-verify-work 4`

Dashboard features are built. Verify they work correctly.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Important Notes

- Always show current position clearly
- Suggest ONE clear next action
- Highlight any blockers prominently
- Keep the output scannable
