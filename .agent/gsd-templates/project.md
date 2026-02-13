# PROJECT.md Template

Use this structure when creating `.planning/PROJECT.md`:

```markdown
# {Project Name}

## Vision
{One paragraph describing what this is and why it matters. Focus on the outcome, not the implementation.}

## Target Users
{Who this is for. Be specific about the primary user persona.}

## Problem Statement
{The problem being solved. What pain point or opportunity does this address?}

## Technical Stack
- **Language:** {primary language}
- **Framework:** {main framework}
- **Database:** {if applicable}
- **Hosting:** {if known}
- **Key Libraries:** {notable dependencies}

## Constraints
{Any technical, business, or timeline constraints that affect decisions}

## Success Criteria
{What does v1 success look like? How will you know it works?}

## Out of Scope (for now)
{Features explicitly deferred to later versions}

## Open Questions
{Anything still undecided that may affect implementation}
```

## Guidelines

### Vision
- One paragraph, 2-4 sentences
- Focus on user value, not tech
- Answer: "What is this and why does it matter?"

### Target Users
- Be specific: "Junior developers learning React" not "developers"
- Primary persona first, secondary if relevant
- Include context: skill level, goals, pain points

### Problem Statement
- The problem, not the solution
- Why existing solutions don't work
- The cost of not solving it

### Technical Stack
- Only include what's decided
- Mark uncertain items with "(TBD)"
- Include reasoning if non-obvious

### Constraints
- Time constraints
- Technical constraints (must use X)
- Business constraints (budget, compliance)
- Don't include obvious constraints

### Out of Scope
- Be explicit about what's NOT included
- Prevents scope creep
- Sets expectations
