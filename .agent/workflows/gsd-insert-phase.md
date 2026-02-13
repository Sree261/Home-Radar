---
description: Insert a new phase at specific position in roadmap
---

# GSD: Insert Phase

Inserts a new phase at a specific position, renumbering subsequent phases.

## Usage
```
/gsd-insert-phase [position]
```

## When to Use
- Need to add urgent work before planned phases
- Discovered missing prerequisite phase
- Want to break large phase into smaller ones

## Steps

1. **Load Current Roadmap**
   - Read `.gsd/core/ROADMAP.md`
   - List all current phases with numbers

2. **Validate Position**
   - Ensure position is valid (1 to N+1)
   - Show what will be affected:
     ```
     Current phases:
     1. Setup
     2. Backend API        ← You want to insert here
     3. Frontend UI
     4. Testing
     
     After insertion:
     1. Setup
     2. [NEW PHASE]
     3. Backend API        ← renumbered from 2
     4. Frontend UI        ← renumbered from 3
     5. Testing            ← renumbered from 4
     ```

3. **Ask About New Phase**
   ```
   1. What is the phase name/goal?
   2. Brief description of deliverables?
   3. Dependencies?
   ```

4. **Renumber Existing Phases**
   > [!CAUTION]
   > This will renumber phases and their folders!
   
   - Rename `.gsd/phases/{N}/` → `.gsd/phases/{N+1}/` for all N >= position
   - Update phase numbers in PLAN.md, SUMMARY.md files
   - Update references in STATE.md

5. **Insert New Phase**
   Add to `.gsd/core/ROADMAP.md` at position:
   
   ```markdown
   ### Phase {position}: [Name]
   - **Goal**: [Description]
   - **Status**: 🔜 NOT_STARTED
   ```

6. **Update All References**
   - Update STATE.md phase references
   - Update any phase cross-references in plans

7. **Confirm Changes**
   ```
   ✓ Inserted Phase {position}: [Name]
   ✓ Renumbered {count} subsequent phases
   
   Updated phases:
   - Phase {N} → Phase {N+1}: [Name]
   ...
   ```

## Warning

> [!WARNING]
> Inserting phases renumbers existing phases and their folders.
> This can break references in your notes or other docs.
> Consider using /gsd-add-phase instead unless insertion is necessary.
