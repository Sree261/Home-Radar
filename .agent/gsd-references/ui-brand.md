# UI & Branding Reference

Guidelines for consistent output formatting across GSD workflows.

## Progress Indicators

### Phase Status Icons
```
✓ Complete
→ In Progress
⚠ Has Issues
✗ Failed
○ Not Started
```

### Progress Bars (for milestone overview)
```
████████░░ 80%
██████░░░░ 60%
████░░░░░░ 40%
██░░░░░░░░ 20%
░░░░░░░░░░ 0%
```

## Section Formatting

### Headers
```
## Phase {N}: {Name} — {Status}
```

### Dividers
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Tables
```
| Column | Column | Column |
|--------|--------|--------|
| data   | data   | data   |
```

## Status Messages

### Success
```
## ✓ Phase {N} Complete

All tasks executed successfully.
```

### Warning
```
## ⚠ Attention Required

{Description of what needs attention}
```

### Error
```
## ✗ Error

{Error description}

**Fix:** {Suggested action}
```

## Next Step Formatting

Always end with clear next action:

```
## Next Step

`/gsd-{command} {args}`

{Brief explanation of what this does}
```

## Report Structure

### Phase Reports
```
## Phase {N}: {Name}

**Status:** {status}
**Tasks:** {completed}/{total}
**Time:** {if tracked}

### Summary
{What was accomplished}

### Details
{Expandable details if needed}

### Issues
{Any problems, or "None"}
```

### Progress Reports
```
## Project: {Name}

**Milestone:** {version}
**Progress:** {bar} {percentage}

| Phase | Status | Goal |
|-------|--------|------|
| 1 | ✓ | {goal} |
| 2 | → | {goal} |
| 3 | ○ | {goal} |
```

## Command References

When showing commands, use code blocks:
```
/gsd-plan-phase 1
```

With description:
```
`/gsd-plan-phase 1` — Create execution plan for Phase 1
```

## Tone

- **Professional but friendly** — Not robotic, not casual
- **Concise** — Say what needs saying, no padding
- **Actionable** — Always end with what to do next
- **Honest** — Report problems clearly, don't hide issues
