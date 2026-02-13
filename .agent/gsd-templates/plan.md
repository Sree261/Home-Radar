# PLAN.md Template

Use this structure when creating `.planning/phases/{phase}/PLAN.md`:

```markdown
---
phase: {N}
name: {Phase Name}
goal: {One-line goal}
status: planned
created: {YYYY-MM-DD}
---

# Phase {N}: {Name}

## Objective
{What this phase delivers and why it matters. 2-3 sentences.}

## Context
{Relevant context from CONTEXT.md, codebase analysis, or previous phases}

## Tasks

<task id="1" type="auto">
<name>{Clear, action-oriented name}</name>
<files>
{file1.ext}
{file2.ext}
</files>
<action>
{Detailed instructions for what to do}

1. {Specific step 1}
2. {Specific step 2}
3. {Specific step 3}

**Implementation notes:**
- {Important detail}
- {Edge case to handle}
</action>
<verify>
{Verification command or check}
Expected: {expected outcome}
</verify>
<done>{Definition of done - what makes this task complete}</done>
</task>

<task id="2" type="auto">
<name>{Task name}</name>
<files>{files}</files>
<action>
{Instructions}
</action>
<verify>{Verification}</verify>
<done>{Done criteria}</done>
</task>

<task id="3" type="user">
<name>{Task requiring user action}</name>
<files>{files if any}</files>
<action>
{What user needs to do}
</action>
<checkpoint>
  <type>setup</type>
  <requires>{What's needed from user}</requires>
</checkpoint>
<verify>{How to verify user completed it}</verify>
<done>{Done criteria}</done>
</task>

## Verification Criteria

After all tasks complete, verify:
- [ ] {Phase goal criterion 1}
- [ ] {Phase goal criterion 2}
- [ ] {Overall phase objective achieved}
```

## Task Structure

### Task Attributes
- `id`: Sequential number within phase
- `type`: `auto` | `user` | `checkpoint`

### Task Elements
- `<name>`: Short, action-oriented (verb + noun)
- `<files>`: Files to create/modify (one per line)
- `<action>`: Detailed implementation instructions
- `<verify>`: How to verify task is complete
- `<done>`: Definition of done

### Task Types

**auto** - Fully automated execution
```xml
<task id="1" type="auto">
```

**user** - Requires user to do something
```xml
<task id="2" type="user">
<checkpoint>
  <type>setup</type>
  <requires>User to configure API key</requires>
</checkpoint>
```

**checkpoint** - Pause for confirmation
```xml
<task id="3" type="checkpoint">
<checkpoint>
  <type>confirm</type>
  <warning>This modifies production data</warning>
</checkpoint>
```

## Guidelines

### Task Sizing
- 15-30 minutes of work each
- One clear deliverable
- If > 30 min, split into subtasks

### Action Instructions
- Specific, not vague
- Include file paths
- Mention edge cases
- Reference patterns to follow

### Verification
- Prefer runnable commands
- Include expected output
- Make it binary (pass/fail)

### Examples

**Bad Task:**
```xml
<task id="1" type="auto">
<name>Add authentication</name>
<files>various files</files>
<action>Implement auth</action>
<verify>Test it</verify>
<done>Auth works</done>
</task>
```

**Good Task:**
```xml
<task id="1" type="auto">
<name>Create login API endpoint</name>
<files>
src/routes/auth.ts
src/middleware/validateLogin.ts
</files>
<action>
Create POST /api/auth/login endpoint:

1. Create src/routes/auth.ts with login handler
2. Accept { email, password } in request body  
3. Validate against users table using bcrypt.compare
4. Return JWT token on success (use jose library)
5. Return 401 with { error: "Invalid credentials" } on failure

Use existing db connection from src/lib/db.ts
Follow error handling pattern from src/routes/users.ts
</action>
<verify>
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'

Expected: 200 with { token: "..." } or 401 with error
</verify>
<done>Login endpoint authenticates users and returns JWT</done>
</task>
```
