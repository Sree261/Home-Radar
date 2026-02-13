---
description: Save current session state for later resumption
---

# GSD: Pause Work

Saves current session state so you can resume later with full context.

## Usage
```
/gsd-pause-work
```

## When to Use
- End of work session
- Switching to different project
- Before a break when mid-task
- Before closing Antigravity

## Steps

1. **Capture Current State**
   Gather information about current work:
   - What task/phase is in progress
   - What files are being edited
   - What's completed vs pending
   - Any blockers or open questions

2. **Update STATE.md**
   Add session snapshot to `.gsd/core/STATE.md`:
   
   ```markdown
   ## Last Session
   - **Paused**: [Timestamp]
   - **Phase**: 2
   - **Task**: 3 of 5 (Create API endpoints)
   - **Status**: IN_PROGRESS
   
   ### What Was Happening
   [Brief description of current work]
   
   ### Files Being Edited
   - `src/api/users.ts` - halfway through implementation
   - `src/types/user.ts` - completed
   
   ### Completed This Session
   - [x] Task 1: Setup types
   - [x] Task 2: Create models
   - [/] Task 3: Create API endpoints (in progress)
   
   ### Next Steps When Resuming
   1. Finish the POST /users endpoint
   2. Add validation
   3. Write tests
   
   ### Open Questions
   - Should we use UUID or auto-increment for user IDs?
   
   ### Blockers
   (none)
   ```

3. **Create Session File**
   Save to `.gsd/sessions/SESSION.md` for quick resume:
   
   ```markdown
   # Session Snapshot
   
   Paused: [Timestamp]
   
   ## Quick Resume
   Run `/gsd-resume-work` to continue where you left off.
   
   ## Context
   Working on Phase 2, Task 3: Create API endpoints
   
   ## Resume Prompt
   "Continue implementing the POST /users endpoint in src/api/users.ts. 
   The types are already defined in src/types/user.ts. 
   Next step is to add validation and write tests."
   ```

4. **Confirm Pause**
   ```
   ✓ Session saved
   
   Current state:
   - Phase 2, Task 3 (in progress)
   - 2 files being edited
   
   To resume: /gsd-resume-work
   ```

## Files Updated
- `.gsd/core/STATE.md` - Updated with session snapshot
- `.gsd/sessions/SESSION.md` - Created/updated with resume context
