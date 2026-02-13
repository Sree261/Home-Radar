---
description: View and modify GSD configuration
---

# GSD Settings

View and modify GSD workflow configuration.

**Compatible with Claude Code GSD** - Uses same config.json format.

## Process

### Step 1: Load Current Config

```
Read .planning/config.json
```

If not exists, show defaults.

### Step 2: Display Current Settings

```
## GSD Settings

| Setting | Current Value | Description |
|---------|---------------|-------------|
| mode | {interactive} | interactive or yolo (auto-approve) |
| depth | {standard} | quick, standard, or comprehensive |
| commit_docs | {true} | Auto-commit .planning/ changes |

### About Settings

**mode:**
- `interactive` — Pause for confirmations (recommended)
- `yolo` — Auto-approve everything (use carefully)

**depth:**
- `quick` — Minimal research, faster execution
- `standard` — Balanced research and speed
- `comprehensive` — Deep research, thorough planning

**commit_docs:**
- `true` — Auto-commit planning documents
- `false` — Manual commits only
```

### Step 3: Offer Changes

```
## Modify Settings

To change a setting, specify:
- "mode interactive" or "mode yolo"
- "depth quick/standard/comprehensive"
- "commit_docs true/false"

Or type "done" to exit.
```

### Step 4: Apply Changes

For each change requested:
1. Validate the value
2. Update config.json
3. Confirm the change

```json
{
  "mode": "{value}",
  "depth": "{value}",
  "commit_docs": {value},
  "created": "{original timestamp}",
  "modified": "{now}",
  "version": "1.0.0"
}
```

### Step 5: Git Commit (if commit_docs is true)

```bash
git add .planning/config.json
git commit -m "chore: update GSD settings"
```

### Step 6: Confirm

```
## Settings Updated

| Setting | Old Value | New Value |
|---------|-----------|-----------|
| {setting} | {old} | {new} |

Settings saved to .planning/config.json
```

## Default Configuration

If no config.json exists, defaults are:

```json
{
  "mode": "interactive",
  "depth": "standard",
  "commit_docs": true,
  "version": "1.0.0"
}
```

## Important Notes

- Changes take effect immediately
- "yolo" mode should be used with caution
- Config is project-specific (not global)
