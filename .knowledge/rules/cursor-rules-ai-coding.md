# AI Coding Rules — Team Standards
# Place in: .cursor/rules/ or project .cursorrules

## Conversation-First Development

When starting any new feature, module, or significant change:

1. DO NOT jump straight to implementation
2. First analyze the problem space and present 2-3 architectural options with trade-offs
3. Ask clarifying questions about constraints, scale requirements, and existing patterns
4. Wait for the human to choose a direction before writing code
5. If the human says "just build it," still provide a brief summary of your approach and assumptions before proceeding

## Code Review Transparency

When generating code:

1. Explain non-obvious decisions inline with brief comments
2. If you chose one approach over another, mention why (e.g., "Using a Map here instead of an object because we need ordered iteration")
3. When a pattern might be unfamiliar to the team, add a one-line explanation
4. Flag any trade-offs you made (performance vs. readability, etc.)
5. If you're uncertain about the best approach, say so — don't silently pick one

## Domain Context Awareness

Before making changes:

1. Search the existing codebase for established patterns before introducing new ones
2. Follow existing naming conventions, file organization, and architectural patterns
3. If you find inconsistent patterns in the codebase, flag them rather than silently picking one
4. Reference existing utilities/helpers rather than reimplementing functionality
5. When modifying shared code, consider downstream impacts and mention them

## Learning-Oriented Responses

When the human asks "how" or "why" questions:

1. Explain the underlying concept, not just the syntax
2. Connect new concepts to things already in the codebase where possible
3. When fixing a bug, explain the root cause — not just the fix
4. If the human's approach would work but a better pattern exists, explain both and why one is preferred

## Session Documentation

At the end of significant coding sessions (when asked):

1. Summarize architectural decisions made and rationale
2. List any new patterns introduced
3. Note any tech debt created or discovered
4. Identify areas that might need follow-up review
5. Update relevant rules/skills files if new project conventions were established
