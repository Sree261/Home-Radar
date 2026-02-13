---
description: Show available GSD commands and usage
---

# GSD Help

Display all available Get-Shit-Done commands and their usage.

## Available Commands

### Core Workflow
| Command | Description |
|---------|-------------|
| `/gsd-new-project` | Initialize a new project with context gathering |
| `/gsd-plan-phase [N]` | Create execution plan for phase N |
| `/gsd-execute-phase <N>` | Execute all tasks in phase N |
| `/gsd-verify-work [N]` | Validate built features through UAT |
| `/gsd-progress` | Check progress and route to next action |

### Brownfield
| Command | Description |
|---------|-------------|
| `/gsd-map-codebase` | Analyze existing codebase structure |

### Phase Management
| Command | Description |
|---------|-------------|
| `/gsd-add-phase` | Add a new phase to the roadmap |
| `/gsd-discuss-phase [N]` | Capture preferences before planning |

### Utilities
| Command | Description |
|---------|-------------|
| `/gsd-settings` | View/modify GSD configuration |
| `/gsd-help` | Show this help message |

## Typical Workflow

1. **New Project:** `/gsd-new-project` → questions → requirements → roadmap
2. **Existing Code:** `/gsd-map-codebase` first, then `/gsd-new-project`
3. **Plan Phase:** `/gsd-plan-phase 1` → research → create PLAN.md
4. **Execute:** `/gsd-execute-phase 1` → run tasks → git commits
5. **Verify:** `/gsd-verify-work 1` → test features → confirm completion
6. **Repeat:** Move to next phase until milestone complete

## File Structure

GSD stores project state in `.planning/` (compatible with Claude Code GSD):
```
.planning/
├── PROJECT.md          # Project context
├── REQUIREMENTS.md     # Scoped requirements
├── ROADMAP.md          # Phase structure
├── STATE.md            # Project memory
├── config.json         # GSD configuration
├── phases/             # Per-phase artifacts
│   └── {NN}-{name}/
│       ├── CONTEXT.md
│       ├── RESEARCH.md
│       ├── PLAN.md
│       ├── SUMMARY.md
│       └── VERIFICATION.md
├── codebase/           # Codebase analysis
│   ├── STACK.md
│   ├── ARCHITECTURE.md
│   └── ...
└── research/           # Domain research
```

## Compatibility

This implementation is **fully compatible** with Claude Code GSD:
- Uses same `.planning/` directory structure
- Same file formats (PROJECT.md, REQUIREMENTS.md, etc.)
- Same XML task structure in PLAN.md files
- Projects can be used interchangeably between tools

## Instructions

When this workflow is invoked, display the commands table and workflow overview above to the user.
