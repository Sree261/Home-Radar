---
description: Add a new phase to the roadmap
---

# GSD Add Phase

Add a new phase to the current milestone's roadmap.

**Compatible with Claude Code GSD** - Updates same ROADMAP.md format.

## Process

### Step 1: Load Current State

```
Read .planning/ROADMAP.md
Read .planning/STATE.md
Read .planning/REQUIREMENTS.md
```

If files missing → Error: "Project not initialized. Run /gsd-new-project first."

### Step 2: Analyze Current Roadmap

Parse existing phases:
- Count current phases
- Identify phase numbering
- Find insertion point (end of milestone)

### Step 3: Gather Phase Details

Ask the user:

```
## Adding New Phase

**Current phases:** {list existing phase names}

1. What should this phase accomplish? (One sentence goal)
2. Which requirements does it address? (From REQUIREMENTS.md)
3. Any dependencies on existing phases?
```

Wait for user response.

### Step 4: Determine Phase Number

New phase gets next sequential number:
```
If 5 phases exist → New phase is Phase 6
```

### Step 5: Update ROADMAP.md

Add new phase section:

```markdown
### Phase {N}: {Name}
**Goal:** {User-provided goal}
**Status:** Not Started
**Requirements:** {requirement IDs}
**Dependencies:** {if any}
```

### Step 6: Update STATE.md

Add to decisions log:
```markdown
## Decisions Log
- {timestamp}: Added Phase {N}: {Name}
```

### Step 7: Git Commit

```bash
git add .planning/ROADMAP.md .planning/STATE.md
git commit -m "docs: add phase {N} - {name}"
```

### Step 8: Confirm

```
## Phase Added

**Phase {N}: {Name}**
Goal: {goal}
Requirements: {requirements}

## Next Steps
- /gsd-discuss-phase {N} — Capture implementation preferences
- /gsd-plan-phase {N} — Create execution plan
- /gsd-progress — View updated roadmap
```

## Important Notes

- Phase names should be descriptive but concise
- Each phase should have a clear, testable goal
- Consider dependencies on other phases
