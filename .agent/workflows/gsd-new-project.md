---
description: Initialize a new project with deep context gathering
---

# GSD New Project

Initialize a new project through a unified flow: questioning → requirements → roadmap.

**Compatible with Claude Code GSD** - Uses same `.planning/` structure.

## What This Creates

```
.planning/
├── PROJECT.md       # Project context and vision
├── REQUIREMENTS.md  # Scoped requirements (v1, v2, out of scope)
├── ROADMAP.md       # Phase structure with goals
├── STATE.md         # Project memory and current position
├── config.json      # Workflow preferences
└── research/        # Domain research (optional)
```

## Process

### Step 1: Check Existing State

```
Read .planning/STATE.md if it exists.
If project already initialized, ask user: "Project already exists. Reinitialize? (This will overwrite existing files)"
```

### Step 2: Check for Existing Codebase

```
Check if codebase has existing code (not just config files).
If substantial code exists and .planning/codebase/ doesn't exist:
  → Suggest: "Detected existing code. Consider running /gsd-map-codebase first."
```

### Step 3: Questioning Phase

Use deep questioning to understand the project. Ask questions in batches of 2-3, wait for responses.

**Round 1 - Vision:**
- What are you building? (One sentence)
- Who is it for?
- What problem does it solve?

**Round 2 - Scope:**
- What's the ONE thing it must do well for v1?
- What features are you tempted to add but should wait?
- Any technical constraints? (language, framework, hosting)

**Round 3 - Details:**
- How will users interact with it? (CLI, web, mobile, API)
- Any integrations needed? (auth, payments, external APIs)
- What does success look like for v1?

**Round 4 - Edge Cases:**
- What could go wrong?
- Any security considerations?
- Performance requirements?

After each round, summarize understanding and ask if anything was missed.

### Step 4: Create PROJECT.md

Write `.planning/PROJECT.md` using this structure:

```markdown
# {Project Name}

## Vision
{One paragraph describing what this is and why it matters}

## Target Users
{Who this is for}

## Problem Statement
{The problem being solved}

## Technical Stack
- **Language:** {language}
- **Framework:** {framework}
- **Database:** {if applicable}
- **Hosting:** {if known}

## Constraints
{Any technical or business constraints}

## Out of Scope (for now)
{Features explicitly deferred}
```

### Step 5: Create REQUIREMENTS.md

Categorize requirements into v1 must-haves, v2 nice-to-haves, and out of scope.

Write `.planning/REQUIREMENTS.md`:

```markdown
# Requirements

## v1 Must-Haves
- [ ] {requirement 1}
- [ ] {requirement 2}
...

## v2 Nice-to-Haves
- [ ] {future requirement 1}
...

## Out of Scope
- {explicitly excluded item 1}
...

## Non-Functional Requirements
- **Performance:** {if applicable}
- **Security:** {if applicable}
- **Accessibility:** {if applicable}
```

### Step 6: Create ROADMAP.md

Break v1 requirements into logical phases (typically 3-6 phases).

Write `.planning/ROADMAP.md`:

```markdown
# Roadmap

## Milestone: v1.0

### Phase 1: {Name}
**Goal:** {What this phase delivers}
**Status:** Not Started
**Requirements:** {comma-separated requirement IDs from REQUIREMENTS.md}

### Phase 2: {Name}
**Goal:** {What this phase delivers}
**Status:** Not Started
**Requirements:** {comma-separated requirement IDs}

... (continue for all phases)

---

## Future Milestones

### v2.0
{Brief description of v2 scope}
```

### Step 7: Create STATE.md

Write `.planning/STATE.md`:

```markdown
# Project State

## Current Position
- **Milestone:** v1.0
- **Phase:** 1 (Not Started)
- **Last Action:** Project initialized

## Decisions Log
{Empty initially - populated during execution}

## Blockers
{None}

## Updated
{Current date/time}
```

### Step 8: Create config.json

Write `.planning/config.json`:

```json
{
  "mode": "interactive",
  "depth": "standard",
  "commit_docs": true,
  "created": "{timestamp}",
  "version": "1.0.0"
}
```

### Step 9: Present Summary

Display the created roadmap to the user and suggest next step:

```
## Project Initialized!

Created:
- .planning/PROJECT.md
- .planning/REQUIREMENTS.md
- .planning/ROADMAP.md
- .planning/STATE.md
- .planning/config.json

## Next Step
/gsd-plan-phase 1

Or first discuss implementation details:
/gsd-discuss-phase 1
```

### Step 10: Git Commit (if git initialized)

```bash
git add .planning/
git commit -m "docs: initialize GSD project structure"
```

## Important Notes

- Ask clarifying questions if responses are vague
- Don't assume - always confirm understanding
- Keep phases small enough to complete in one session
- Each phase should have a clear, testable deliverable
