---
description: Remove a phase from the roadmap
---

# GSD: Remove Phase

Removes a phase from the roadmap and optionally cleans up its files.

## Usage
```
/gsd-remove-phase [phase_number]
```

## When to Use
- Phase is no longer needed
- Requirements changed
- Phase was added by mistake

## Steps

1. **Load Phase Info**
   - Read `.gsd/core/ROADMAP.md`
   - Read `.gsd/phases/{N}/PLAN.md` if exists
   - Show phase details to user

2. **Confirm Removal**
   ```
   ⚠️  You're about to remove:
   
   Phase {N}: [Name]
   Goal: [Description]
   Status: [Current status]
   
   Are you sure? (yes/no)
   ```

3. **Check Phase Status**
   - If status is `EXECUTED` or `COMPLETE`: Extra confirmation
     ```
     ⚠️  This phase has work completed!
     
     Really remove it? This will delete:
     - Phase plan and summary files
     - Any verification results
     
     Type 'DELETE' to confirm:
     ```

4. **Remove from ROADMAP.md**
   - Delete the phase section from `.gsd/core/ROADMAP.md`
   - Do NOT renumber other phases (to preserve history)

5. **Handle Phase Files**
   Ask user:
   ```
   What should I do with phase files in .gsd/phases/{N}/?
   
   1. Delete them (clean removal)
   2. Archive to .gsd/archived/phase-{N}/ (keep for reference)
   3. Leave them (manual cleanup later)
   
   Choose (1/2/3):
   ```

6. **Update STATE.md**
   - Add to recent activity:
     ```
     - [Date] Removed Phase {N}: [Name]
     ```
   - Remove from any tracking sections

7. **Confirm Removal**
   ```
   ✓ Removed Phase {N}: [Name] from roadmap
   ✓ Files: [deleted/archived/kept]
   
   Note: Other phase numbers were NOT changed to preserve history.
   ```

## Important Notes

> [!IMPORTANT]
> Phase numbers are NOT renumbered after removal.
> If you remove Phase 3, you'll have: 1, 2, 4, 5...
> This preserves git history and references in commits.

> [!TIP]
> If you need continuous numbering, use /gsd-insert-phase to add
> replacement phases rather than removing and renumbering.
