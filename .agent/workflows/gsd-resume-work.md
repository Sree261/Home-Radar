---
description: Resume work from a saved session state
---

# GSD: Resume Work

Restores context from a previous session and continues where you left off.

## Usage
```
/gsd-resume-work
```

## When to Use
- Starting a new Antigravity session
- After running `/gsd-pause-work`
- When returning to a project after time away

## Steps

1. **Load Session State**
   - Read `.gsd/sessions/SESSION.md` for quick context
   - Read `.gsd/core/STATE.md` for full state
   - Read relevant phase plan if mid-phase

2. **Display Session Summary**
   ```
   ╔═══════════════════════════════════════════╗
   ║           RESUMING SESSION                ║
   ╠═══════════════════════════════════════════╣
   ║ Last Active: [Timestamp]                  ║
   ║ Time Away: 2 hours                        ║
   ╚═══════════════════════════════════════════╝
   
   You were working on:
   ┌───────────────────────────────────────────┐
   │ Phase 2: User Authentication              │
   │ Task 3/5: Create API endpoints            │
   │ Status: IN_PROGRESS                       │
   └───────────────────────────────────────────┘
   
   Files in progress:
   • src/api/users.ts (partially implemented)
   • src/types/user.ts (completed)
   
   What was happening:
   "Implementing POST /users endpoint, types are done,
   need to add validation and tests"
   
   Open questions from last session:
   • Should we use UUID or auto-increment for user IDs?
   ```

3. **Offer Options**
   ```
   How would you like to proceed?
   
   1. Continue where I left off (recommended)
   2. Show me the current phase plan
   3. Show me the files I was editing
   4. Start fresh on a different task
   5. Check overall progress first
   
   [1/2/3/4/5]:
   ```

4. **Restore Context**
   Based on choice:
   
   - **Continue**: Read the in-progress files, summarize current state, and pick up the task
   - **Show plan**: Display `.gsd/phases/{N}/PLAN.md`
   - **Show files**: Open/display the files from last session
   - **Different task**: Show available tasks in current phase
   - **Progress**: Run `/gsd-progress`

5. **Clear Session File**
   After successful resume:
   - Archive SESSION.md to STATE.md history
   - Mark session as resumed

## No Session Found
If no SESSION.md exists:
```
No saved session found.

Current project state:
- Phase: 2
- Status: PLANNED

Would you like to:
1. Continue with phase 2: /gsd-execute-phase 2
2. Check progress: /gsd-progress
3. Start fresh: /gsd-new-project
```

## Files Read
- `.gsd/sessions/SESSION.md` - Session snapshot
- `.gsd/core/STATE.md` - Full project state
- `.gsd/phases/{N}/PLAN.md` - Current phase plan (if applicable)
