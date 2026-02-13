# Questioning Reference

Guidelines for effective context gathering during project initialization.

## Principles

### 1. Ask, Don't Assume
Never fill in blanks yourself. If something is unclear, ask.

### 2. Batch Questions
Ask 2-3 related questions at a time, not one at a time (too slow) or all at once (overwhelming).

### 3. Summarize and Confirm
After each batch, summarize your understanding and ask if it's correct.

### 4. Go Deep on Ambiguity
If an answer is vague, ask follow-up questions to clarify.

### 5. Know When to Stop
Stop when you have enough to create a clear PROJECT.md and REQUIREMENTS.md.

## Question Categories

### Vision Questions
- What are you building?
- Who is it for?
- What problem does it solve?
- Why now?

### Scope Questions
- What's the ONE thing it must do well?
- What features are tempting but should wait?
- What's explicitly out of scope?

### Technical Questions
- Any constraints? (language, framework, etc.)
- Any existing code to integrate with?
- Deployment requirements?

### User Experience Questions
- How will users interact with it?
- What's the primary user flow?
- What happens when things go wrong?

### Edge Case Questions
- What could break?
- Security considerations?
- Performance requirements?
- Scale expectations?

## Anti-Patterns

❌ **Assuming defaults without asking**
"I'll use React since that's common"

✅ **Asking about preferences**
"Any framework preference, or should I suggest one?"

---

❌ **Moving on when confused**
"I think I understand, let's continue"

✅ **Clarifying ambiguity**
"When you say 'dashboard', do you mean admin dashboard or user dashboard?"

---

❌ **Asking everything at once**
[20 questions in one message]

✅ **Batching logically**
[3 related questions, wait for response, summarize, continue]

## Example Flow

```
Round 1:
Q: What are you building in one sentence?
Q: Who's the primary user?
Q: What problem does it solve for them?

[Wait for response]

"Let me confirm: You're building a [X] for [Y] to help them [Z]. Correct?"

Round 2:
Q: What's the ONE thing it must do well for v1?
Q: Anything you're tempted to add but should save for later?

[Continue pattern...]
```
