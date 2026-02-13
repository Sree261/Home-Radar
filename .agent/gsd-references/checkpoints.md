# Checkpoints Reference

Guidelines for handling interactive checkpoints during execution.

## What Are Checkpoints?

Checkpoints are pause points in execution that require user input before continuing. They ensure human oversight at critical moments.

## Checkpoint Types

### 1. User Setup Required
Task requires user to do something outside the code:
- Set up API keys
- Configure external service
- Make design decision
- Approve visual output

```xml
<task id="3" type="user">
<name>Configure Stripe Keys</name>
<checkpoint>
  <type>setup</type>
  <requires>User to add STRIPE_SECRET_KEY to .env</requires>
  <verify>Check .env contains valid Stripe key format</verify>
</checkpoint>
</task>
```

### 2. Confirmation Required
Need user to confirm before proceeding:
- Destructive operations
- Irreversible changes
- Production deployments

```xml
<task id="5" type="checkpoint">
<name>Database Migration</name>
<checkpoint>
  <type>confirm</type>
  <warning>This will modify the production database schema</warning>
  <requires>User confirmation to proceed</requires>
</checkpoint>
</task>
```

### 3. Decision Required
Multiple valid paths, user must choose:
- Architecture decisions
- Design choices
- Trade-off selections

```xml
<task id="7" type="checkpoint">
<name>Auth Strategy</name>
<checkpoint>
  <type>decision</type>
  <options>
    <option value="jwt">JWT tokens (stateless, scalable)</option>
    <option value="session">Server sessions (simpler, more secure)</option>
  </options>
  <requires>User to select authentication approach</requires>
</checkpoint>
</task>
```

### 4. Manual Testing
User needs to test something:
- Visual appearance
- User experience
- Integration behavior

```xml
<task id="9" type="checkpoint">
<name>Review Dashboard Layout</name>
<checkpoint>
  <type>manual_test</type>
  <instructions>Open localhost:3000/dashboard and check layout</instructions>
  <requires>User confirms layout matches expectations</requires>
</checkpoint>
</task>
```

## Checkpoint Flow

### 1. Present Checkpoint
```
## Checkpoint: {Type}

**Task:** {Task ID} - {Task Name}
**Progress:** {completed}/{total} tasks complete

### What's Needed

{Checkpoint instructions}

### Options
{If decision type: list options}

---

Waiting for your response...
```

### 2. Wait for Response

Accept various response formats:
- "done" / "complete" / "yes" → Proceed
- "approved" / "confirmed" → Proceed
- Issue description → Log issue, decide how to proceed
- Option selection → Record decision, proceed

### 3. Record and Continue

Log the checkpoint resolution:
```markdown
## Decisions Log
- {timestamp}: Checkpoint {task_id} - User confirmed {action}
```

Continue to next task.

## Handling Checkpoint Issues

### User Reports Problem
```
## Issue Reported at Checkpoint

**Task:** {id}
**Problem:** {user description}

### Options
1. Create fix task and continue
2. Skip this task
3. Abort phase execution

Your choice?
```

### User Can't Complete Setup
```
## Setup Blocked

**Required:** {what's needed}
**Blocker:** {user explanation}

### Options
1. Skip and add to blockers list
2. Wait (pause execution)
3. Abort phase

Your choice?
```

## Best Practices

### When to Use Checkpoints
✅ External service configuration
✅ Destructive/irreversible operations
✅ Design decisions that affect later work
✅ Verification that requires human eyes

### When NOT to Use Checkpoints
❌ Every task (too disruptive)
❌ Trivial confirmations
❌ Things that can be automatically verified
❌ Decisions you can make reasonably

### Checkpoint Placement
- Put checkpoints between dependent task groups when possible
- Don't checkpoint in the middle of related tasks
- Group related setup steps into one checkpoint
