# REQUIREMENTS.md Template

Use this structure when creating `.planning/REQUIREMENTS.md`:

```markdown
# Requirements

## v1 Must-Haves

### Functional Requirements
- [ ] **REQ-001:** {Requirement description}
- [ ] **REQ-002:** {Requirement description}
- [ ] **REQ-003:** {Requirement description}

### Technical Requirements
- [ ] **TECH-001:** {Technical requirement}
- [ ] **TECH-002:** {Technical requirement}

## v2 Nice-to-Haves
- [ ] **REQ-101:** {Future requirement}
- [ ] **REQ-102:** {Future requirement}

## Out of Scope
- {Explicitly excluded item 1}
- {Explicitly excluded item 2}

## Non-Functional Requirements

### Performance
- {Response time requirements}
- {Throughput requirements}
- {Resource constraints}

### Security
- {Authentication requirements}
- {Authorization requirements}
- {Data protection requirements}

### Accessibility
- {WCAG level if applicable}
- {Key accessibility requirements}

### Compatibility
- {Browser support}
- {Device support}
- {API versioning}

## Dependencies
- {External dependency 1}
- {External dependency 2}

## Assumptions
- {Assumption 1}
- {Assumption 2}
```

## Guidelines

### Requirement IDs
- Use consistent prefix: REQ-001, TECH-001, etc.
- Sequential numbering within category
- IDs are referenced in ROADMAP.md phases

### Good Requirements
✅ Specific and testable
✅ One thing per requirement
✅ Written from user perspective (when possible)
✅ Include acceptance criteria

### Bad Requirements
❌ Vague ("should be fast")
❌ Multiple requirements in one
❌ Implementation details ("use Redis")
❌ Unmeasurable

### Examples

**Bad:**
- "The app should be user-friendly"
- "Handle authentication and user management"

**Good:**
- "Users can log in with email/password"
- "Login form shows validation errors within 100ms"
- "Session expires after 24 hours of inactivity"

### Prioritization
- v1 Must-Haves: Required for launch
- v2 Nice-to-Haves: Valuable but can wait
- Out of Scope: Explicitly excluded

### Checkboxes
- Start all as unchecked `[ ]`
- Check `[x]` when requirement is verified complete
- Used by /gsd-verify-work to track completion
