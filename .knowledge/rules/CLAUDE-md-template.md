# CLAUDE.md — Project AI Coding Standards

> Drop this in your project root. Claude Code reads it automatically.
> Cursor users: copy relevant sections into .cursor/rules/

## How We Use AI on This Team

### Before You Code
- Start every new feature with a **design conversation**, not a prompt for code
- Ask the AI for 2-3 options with trade-offs before picking a direction
- If you're unsure about the right approach, that's the signal to talk it through — not to just generate something

### While You Code
- **Read every line** the AI generates. If you can't explain it, don't commit it.
- Ask "why" liberally — "why this pattern?", "why not X instead?"
- If the AI introduces a pattern that doesn't exist in the codebase yet, flag it in PR review

### After You Code
- On significant sessions, ask the AI to summarize decisions made
- Update this file or docs/decisions/ with new conventions
- If you discovered a footgun or non-obvious behavior, document it below

---

## Project Conventions

<!-- Add your project-specific conventions here. Examples: -->

### Naming
- Components: PascalCase
- Utilities: camelCase
- Constants: SCREAMING_SNAKE_CASE
- Files: kebab-case

### Architecture
- [Add your architecture patterns here]

### Error Handling
- [Add your error handling conventions here]

---

## Known Footguns

<!-- Things the AI (or a new team member) should know to avoid -->
<!-- Example: -->
<!-- - Don't use `datetime.now()` in tests — use the test clock fixture -->
<!-- - The `user.email` field can be null for SSO users — always null-check -->

---

## Decision Log

<!-- Lightweight ADRs — add new entries at the top -->

### YYYY-MM-DD: [Decision Title]
**Context:** [Problem]
**Decision:** [What we chose]
**Why:** [Key reason, 1-2 sentences]
