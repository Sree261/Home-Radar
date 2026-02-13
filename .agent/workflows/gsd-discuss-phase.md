---
description: Capture implementation preferences before planning
---

# GSD Discuss Phase

Shape implementation details before planning. Captures your preferences so the plan matches your vision.

**Compatible with Claude Code GSD** - Creates same CONTEXT.md format.

## Arguments
- `[N]` - Phase number (optional, uses next unplanned phase if omitted)

## Why Use This

Your roadmap has a sentence or two per phase. That's not enough to build exactly what you imagine. This step captures preferences before research and planning.

## Process

### Step 1: Load Phase Context

```
Read .planning/ROADMAP.md
Read .planning/STATE.md
Read .planning/PROJECT.md
```

Identify phase goal and requirements.

### Step 2: Analyze Phase Type

Determine what kind of work this phase involves:

| Phase Type | Discussion Areas |
|------------|------------------|
| **UI/Visual** | Layout, density, interactions, empty states, responsiveness |
| **API/Backend** | Response format, error handling, authentication, rate limits |
| **CLI Tool** | Flags, output format, verbosity, error messages |
| **Data/Content** | Structure, validation, relationships, migrations |
| **Infrastructure** | Deployment, scaling, monitoring, security |

### Step 3: Ask Targeted Questions

Based on phase type, ask relevant questions:

**For UI/Visual phases:**
```
## Discussing Phase {N}: {Name}

Let's capture your preferences before planning.

**Layout & Organization:**
1. What's the primary layout? (cards, list, table, grid, etc.)
2. How dense should information be? (compact, comfortable, spacious)
3. What happens when there's no data? (empty state design)

**Interactions:**
4. Key user actions on this screen?
5. Any animations or transitions needed?
6. Mobile considerations?

**Style:**
7. Should this match existing patterns or try something new?
8. Any specific components you want to use or avoid?

Answer any that apply, skip others with "skip" or "default".
```

**For API/Backend phases:**
```
## Discussing Phase {N}: {Name}

**Data Format:**
1. Response format? (JSON, specific structure)
2. Pagination approach? (offset, cursor, none)
3. How should errors be returned?

**Behavior:**
4. Any caching requirements?
5. Rate limiting needed?
6. Authentication/authorization model?

**Edge Cases:**
7. What happens with invalid input?
8. Timeout handling?

Answer any that apply, skip others.
```

### Step 4: Capture Decisions

For each answered question, record the decision:

```markdown
## Layout
User wants: Card layout with 3 columns on desktop, single column mobile

## Empty States
User wants: Friendly illustration + clear CTA, not just "No items"

## Interactions
User wants: Hover previews on cards, click to expand details
```

### Step 5: Create CONTEXT.md

Write `.planning/phases/{phase}/CONTEXT.md`:

```markdown
---
phase: {N}
name: {Phase Name}
discussed: {timestamp}
---

# Phase {N}: {Name} — Context

## Goal
{From ROADMAP.md}

## User Preferences

### {Category 1}
{Decision and reasoning}

### {Category 2}
{Decision and reasoning}

...

## Constraints
{Any constraints mentioned}

## Open Questions
{Anything still undecided}

## References
{Any examples, inspirations, or existing patterns mentioned}
```

### Step 6: Update State

Update `.planning/STATE.md`:
```markdown
## Current Position
- **Phase:** {N} (Discussed)
- **Last Action:** Captured context for Phase {N}
```

### Step 7: Git Commit

```bash
git add .planning/phases/{phase}/CONTEXT.md
git add .planning/STATE.md
git commit -m "docs(phase-{N}): capture implementation context"
```

### Step 8: Summarize and Route

```
## Phase {N}: {Name} — Context Captured

### Key Decisions
- {Decision 1}
- {Decision 2}
- {Decision 3}

### Still Open
- {Open question if any}

## Next Step
/gsd-plan-phase {N}

The planner will use these preferences to create a detailed plan.
```

## Skipping Discussion

If user wants to skip:
```
No problem! The planner will use reasonable defaults.
Run: /gsd-plan-phase {N}
```

## Important Notes

- Focus on decisions, not implementation details
- Don't overwhelm with too many questions
- Record "defaults" if user explicitly chooses default behavior
- This context feeds directly into planning
