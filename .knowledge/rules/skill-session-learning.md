# Skill: Session Learning Capture

## Purpose
After significant AI coding sessions, capture decisions, patterns, and learnings so future sessions retain domain context. This is the "second brain" — the persistent memory layer that makes AI coding compound over time.

## When to Trigger
- End of any session involving architectural decisions
- After introducing a new pattern, library, or convention
- After debugging a non-trivial issue (capture the root cause)
- When the human says "summarize this session" or "update the docs"

## What to Capture

### Architecture Decision Records (ADRs)
```markdown
## ADR: [Title]
**Date:** YYYY-MM-DD
**Status:** Accepted | Superseded | Deprecated
**Context:** What problem were we solving?
**Decision:** What did we choose?
**Alternatives Considered:** What else was on the table?
**Consequences:** What trade-offs did we accept?
```

### Pattern Registry
When a new pattern is established, add it to the project's pattern index:
```markdown
## Pattern: [Name]
**Use When:** [Scenario]
**Example:** [File path or inline snippet]
**Avoid:** [Anti-pattern it replaces]
```

### Bug Post-Mortems (Lightweight)
```markdown
## Bug: [Brief description]
**Root Cause:** [What actually went wrong]
**Fix:** [What we changed]
**Prevention:** [How to avoid this class of bug]
```

## Where to Store
- `docs/decisions/` — ADRs
- `docs/patterns/` — Pattern registry
- `.cursor/rules/` or `CLAUDE.md` — Active rules the AI should follow
- Project README or CONTRIBUTING.md — Onboarding-relevant learnings

## Output Format
Keep entries concise. A good ADR is 5-10 lines. A good pattern entry is 3-5 lines. If it takes more than a paragraph to explain, it probably needs a diagram — create one.
