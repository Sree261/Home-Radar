---
description: Create detailed execution plan for a phase
---

# GSD Plan Phase

Create executable task plans (PLAN.md) for a roadmap phase with integrated research.

**Compatible with Claude Code GSD** - Uses same `.planning/` structure and XML task format.

## Arguments
- `[N]` - Phase number (optional, auto-detects next unplanned phase if omitted)
- `--skip-research` - Skip research, go straight to planning
- `--gaps` - Gap closure mode (reads VERIFICATION.md, creates fix plans)

## Process

### Step 1: Load Project State

```
Read .planning/STATE.md
Read .planning/ROADMAP.md
Read .planning/REQUIREMENTS.md
Read .planning/PROJECT.md
```

If any core files missing → Error: "Project not initialized. Run /gsd-new-project first."

### Step 2: Resolve Phase

If phase number provided:
  - Validate it exists in ROADMAP.md
  - Get phase name and goal

If no phase number:
  - Find first phase with status "Not Started" or "Planned"
  - Use that phase number

Create phase directory if needed:
```
.planning/phases/{NN}-{phase-name}/
```

### Step 3: Check for Context

```
Check if .planning/phases/{phase}/CONTEXT.md exists
If exists, load it for planning context
```

### Step 4: Research Phase (unless --skip-research)

Investigate how to implement this phase:

1. **Analyze Requirements:**
   - What specific features need to be built?
   - What are the acceptance criteria?

2. **Technical Research:**
   - What libraries/tools are needed?
   - Are there existing patterns in the codebase to follow?
   - Any potential gotchas or edge cases?

3. **If .planning/codebase/ exists:**
   - Read relevant codebase docs (ARCHITECTURE.md, CONVENTIONS.md, etc.)
   - Identify existing patterns to follow

4. **Write Research Summary:**

Write `.planning/phases/{phase}/RESEARCH.md`:

```markdown
# Phase {N} Research: {Name}

## Goal
{From ROADMAP.md}

## Requirements Analysis
{Breakdown of what needs to be built}

## Technical Approach
{How to implement this}

## Libraries/Dependencies
{If any new ones needed}

## Existing Patterns to Follow
{From codebase analysis}

## Risks & Mitigations
{Potential issues and how to handle}

## Open Questions
{Anything that needs clarification}
```

### Step 5: Create Execution Plan

Break the phase into atomic tasks. Each task should:
- Take 15-30 minutes to execute
- Have a clear deliverable
- Be independently verifiable

Write `.planning/phases/{phase}/PLAN.md`:

```markdown
---
phase: {N}
name: {Phase Name}
goal: {Phase Goal}
status: planned
created: {timestamp}
---

# Phase {N}: {Name}

## Objective
{What this phase delivers and why}

## Context
{Relevant decisions from CONTEXT.md if exists}

## Tasks

<task id="1" type="auto">
<name>{Task Name}</name>
<files>{files to create or modify}</files>
<action>
{Detailed instructions for what to do}
- Step 1
- Step 2
- Include specific implementation details
</action>
<verify>
{How to verify this task is complete}
- Command to run
- Expected output
</verify>
<done>{Definition of done}</done>
</task>

<task id="2" type="auto">
<name>{Task Name}</name>
<files>{files}</files>
<action>
{Instructions}
</action>
<verify>{Verification}</verify>
<done>{Done criteria}</done>
</task>

... (continue for all tasks)

## Verification Criteria

After all tasks complete, verify:
- [ ] {Criterion 1}
- [ ] {Criterion 2}
- [ ] {Overall phase goal achieved}
```

### Task Types

- `type="auto"` - Can be executed automatically
- `type="user"` - Requires user interaction (e.g., API keys, design decisions)
- `type="checkpoint"` - Pause for user confirmation before proceeding

### Step 6: Validate Plan

Check the plan for completeness:
- [ ] All requirements for this phase are covered
- [ ] Tasks are properly sequenced
- [ ] Each task has clear verification criteria
- [ ] No task is too large (split if > 30 min)
- [ ] Dependencies between tasks are clear

If issues found, revise the plan.

### Step 7: Update State

Update `.planning/STATE.md`:
```markdown
## Current Position
- **Phase:** {N} (Planned)
- **Last Action:** Created plan for Phase {N}
```

Update `.planning/ROADMAP.md`:
```markdown
### Phase {N}: {Name}
**Status:** Planned
```

### Step 8: Git Commit

```bash
git add .planning/phases/{phase}/
git add .planning/STATE.md .planning/ROADMAP.md
git commit -m "docs(phase-{N}): create execution plan"
```

### Step 9: Present Summary

```
## Phase {N}: {Name} — Planned

**Tasks:** {count}
**Estimated Time:** {estimate}

### Task Overview
1. {Task 1 name} — {brief description}
2. {Task 2 name} — {brief description}
...

## Next Step
/gsd-execute-phase {N}
```

## Gap Closure Mode (--gaps)

When `--gaps` flag is used:

1. Read `.planning/phases/{phase}/VERIFICATION.md`
2. Extract failed verifications
3. For each gap:
   - Analyze root cause
   - Create fix task in PLAN.md
4. Mark new tasks with `gap_closure: true` in frontmatter

## Important Notes

- Keep tasks atomic - one clear objective each
- Include specific file paths in task definitions
- Verification should be runnable commands where possible
- If uncertain about approach, note it in RESEARCH.md
