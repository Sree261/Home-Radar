---
description: Quick mode for small tasks without full phase planning
---

# GSD: Quick

Execute a small task quickly without full phase planning overhead.

## Usage
```
/gsd-quick [task description]
```

## When to Use
- Bug fixes
- Small features (< 30 min work)
- Refactoring
- Documentation updates
- Quick experiments

## When NOT to Use
- New features spanning multiple files
- Anything needing verification steps
- Work that should be tracked in roadmap

## Steps

1. **Understand the Task**
   - Parse the task description
   - Identify affected files
   - Estimate scope (if > 30 min, suggest full planning)

2. **Quick Plan**
   Generate inline plan (not saved to file):
   
   ```
   QUICK TASK: Fix login button not responding
   
   Files: src/components/LoginButton.tsx
   
   Plan:
   1. Check onClick handler attachment
   2. Verify event not being prevented
   3. Test fix
   
   Proceed? (y/n)
   ```

3. **Execute**
   - Make the changes
   - Run relevant tests
   - Verify the fix

4. **Optional: Git Commit**
   ```
   Create commit? (y/n)
   
   Suggested: fix: resolve login button click handler
   ```

5. **Log to STATE.md** (optional)
   Add to recent activity:
   ```
   - [Date] Quick fix: Login button not responding
   ```

## Examples

```
/gsd-quick fix the typo in the welcome message
```

```
/gsd-quick add console.log to debug the API response
```

```
/gsd-quick rename UserService to UserRepository
```

```
/gsd-quick update README with new setup instructions
```

## Output
- No files created in `.gsd/phases/`
- Optional STATE.md update
- Optional git commit
