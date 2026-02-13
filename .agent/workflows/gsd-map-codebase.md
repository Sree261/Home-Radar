---
description: Analyze existing codebase with parallel mapping
---

# GSD Map Codebase

Analyze existing codebase to produce structured documentation in `.planning/codebase/`.

**Compatible with Claude Code GSD** - Creates same codebase documentation format.

## When to Use

- **Brownfield projects** - Before `/gsd-new-project` to understand existing code
- **Refresh understanding** - After major changes to update codebase docs
- **Onboarding** - When joining an unfamiliar codebase
- **Before refactoring** - To understand current state

## What This Creates

```
.planning/codebase/
├── STACK.md         # Technology stack and dependencies
├── ARCHITECTURE.md  # System architecture and patterns
├── STRUCTURE.md     # Directory and file organization
├── CONVENTIONS.md   # Coding standards and patterns
├── TESTING.md       # Test setup and coverage
├── INTEGRATIONS.md  # External services and APIs
└── CONCERNS.md      # Technical debt and issues
```

## Process

### Step 1: Check Existing Analysis

```
Check if .planning/codebase/ exists
If exists, ask: "Codebase already mapped. Refresh? (y/n)"
```

### Step 2: Create Directory

```
Create .planning/codebase/ if not exists
```

### Step 3: Discover Project Structure

Analyze the project root:

```
List all files and directories
Identify key files:
- package.json, requirements.txt, Cargo.toml, go.mod, etc.
- README.md, CONTRIBUTING.md
- Configuration files (.env.example, config/, etc.)
- Source directories (src/, app/, lib/, etc.)
- Test directories (test/, tests/, __tests__/, etc.)
```

### Step 4: Analyze Technology Stack

Examine dependency files and create `.planning/codebase/STACK.md`:

```markdown
# Technology Stack

## Language
- **Primary:** {language} {version}
- **Secondary:** {if applicable}

## Framework
- **Main:** {framework} {version}
- **Why:** {if deducible}

## Dependencies

### Production
| Package | Version | Purpose |
|---------|---------|---------|
| {name} | {version} | {purpose} |
...

### Development
| Package | Version | Purpose |
|---------|---------|---------|
| {name} | {version} | {purpose} |
...

## Build Tools
- {bundler, compiler, etc.}

## Runtime
- {Node version, Python version, etc.}
```

### Step 5: Analyze Architecture

Examine code structure and create `.planning/codebase/ARCHITECTURE.md`:

```markdown
# Architecture

## Pattern
{MVC, Clean Architecture, Microservices, Monolith, etc.}

## Layers
```
{ASCII diagram of layers}
```

## Key Components
| Component | Location | Responsibility |
|-----------|----------|----------------|
| {name} | {path} | {what it does} |
...

## Data Flow
{How data moves through the system}

## State Management
{How state is handled}

## API Design
{REST, GraphQL, RPC, etc.}
```

### Step 6: Document Structure

Map directory layout and create `.planning/codebase/STRUCTURE.md`:

```markdown
# Project Structure

## Directory Layout
```
{project-name}/
├── src/           # Source code
│   ├── components/  # UI components
│   ├── utils/       # Utilities
│   └── ...
├── tests/         # Test files
├── docs/          # Documentation
└── ...
```

## Key Files
| File | Purpose |
|------|---------|
| {path} | {purpose} |
...

## Entry Points
- **Main:** {file}
- **CLI:** {if applicable}
- **API:** {if applicable}
```

### Step 7: Identify Conventions

Analyze code patterns and create `.planning/codebase/CONVENTIONS.md`:

```markdown
# Coding Conventions

## Naming
- **Files:** {kebab-case, PascalCase, etc.}
- **Functions:** {camelCase, snake_case, etc.}
- **Classes:** {PascalCase, etc.}
- **Constants:** {UPPER_SNAKE_CASE, etc.}

## Code Style
- **Indentation:** {spaces/tabs, count}
- **Quotes:** {single/double}
- **Semicolons:** {yes/no}
- **Line Length:** {max chars}

## Patterns Used
- {Pattern 1} — {where and why}
- {Pattern 2} — {where and why}

## Import Organization
{How imports are ordered}

## Error Handling
{Common error handling patterns}

## Comments
{Documentation style}
```

### Step 8: Analyze Testing

Examine test setup and create `.planning/codebase/TESTING.md`:

```markdown
# Testing

## Framework
- **Unit:** {Jest, pytest, etc.}
- **Integration:** {if applicable}
- **E2E:** {Playwright, Cypress, etc.}

## Structure
```
tests/
├── unit/
├── integration/
└── e2e/
```

## Running Tests
```bash
{test command}
```

## Coverage
{Current coverage if measurable}

## Testing Patterns
- {Pattern used}
- {Mocking approach}
```

### Step 9: Document Integrations

Find external connections and create `.planning/codebase/INTEGRATIONS.md`:

```markdown
# External Integrations

## APIs
| Service | Purpose | Auth |
|---------|---------|------|
| {name} | {purpose} | {type} |
...

## Databases
| Type | Purpose | Connection |
|------|---------|------------|
| {type} | {purpose} | {how connected} |
...

## Third-Party Services
- {Service 1} — {purpose}
- {Service 2} — {purpose}

## Environment Variables
| Variable | Purpose | Required |
|----------|---------|----------|
| {name} | {purpose} | {yes/no} |
...
```

### Step 10: Identify Concerns

Note issues and create `.planning/codebase/CONCERNS.md`:

```markdown
# Technical Concerns

## Technical Debt
| Area | Issue | Severity | Notes |
|------|-------|----------|-------|
| {area} | {issue} | {high/med/low} | {notes} |
...

## Security Considerations
- {Consideration 1}
- {Consideration 2}

## Performance
- {Known bottlenecks}
- {Optimization opportunities}

## Missing
- {What's missing that should exist}

## Recommendations
1. {Recommendation 1}
2. {Recommendation 2}
```

### Step 11: Git Commit

```bash
git add .planning/codebase/
git commit -m "docs: map existing codebase"
```

### Step 12: Present Summary

```
## Codebase Mapped

Created 7 documents in .planning/codebase/:
- STACK.md — {language} + {framework}
- ARCHITECTURE.md — {pattern}
- STRUCTURE.md — {X directories, Y files}
- CONVENTIONS.md — {key patterns}
- TESTING.md — {framework}
- INTEGRATIONS.md — {X integrations}
- CONCERNS.md — {X items noted}

## Next Step
/gsd-new-project

The codebase analysis will inform project planning.
```

## Important Notes

- Be thorough but concise
- Note what you couldn't determine
- Flag any red flags in CONCERNS.md
- This analysis informs all future planning
