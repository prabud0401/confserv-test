# Rules for `.knowledge`

This directory holds the **authoritative rules and handbook** for how we keep, name, and extend the **Conference Services (ConfServ)** knowledge base in Git (`backend.highgate_conference_services`).

**Start here before adding or reorganizing anything under `.knowledge/`.**

| Document | Purpose |
|----------|---------|
| [**knowledge-handbook.md**](knowledge-handbook.md) | Full handbook: purpose, layout, naming, multi-developer sessions, security, how to add new top-level folders, and **AI/agent** behavior. |
| [**meeting-agenda-miro.md**](meeting-agenda-miro.md) | **Miro-first** agendas & diagrams — ConfServ board, workflow, agent checklist. |
| **[`flow/README.md`](../flow/README.md)** | **Mermaid Live** (`.mmd`) — backend Delphi pull → SQL and mirror ERD; keep in sync with schema/sync changes. |
| **[`reference/miro-boards.md`](../reference/miro-boards.md)** | ConfServ Miro board URL(s) and registered docs/diagrams. |

### Contributor playbooks (prompt snippets)

Optional copy/paste prompts for reviews and clarification workflows. **Not** runtime policy for the Django app.

| File | Topic |
|------|-------|
| [claim-verification-review.md](claim-verification-review.md) | Audit factual claims in the last assistant response |
| [clarify-first-rewrite.md](clarify-first-rewrite.md) | Rewrite text for no-prior-context readers |
| [grill-me.md](grill-me.md) | Stress-test a plan (Cursor rule / “grill me”) |
| [interview-until-95-confidence.md](interview-until-95-confidence.md) | Drive problem understanding before implementation |
| [llm-prompt-playbook.md](llm-prompt-playbook.md) | General LLM prompting patterns |
| [multi-angle-problem-solver.md](multi-angle-problem-solver.md) | Attack a problem from several angles |
| [the-prompt-that-works.md](the-prompt-that-works.md) | Durable prompt structure reference |

### Client-facing communications (clients will read or receive)

Use when drafting **email, messages, PDFs, slides, diagram copy**, or any deliverable a **client** sees.

| File | Topic |
|------|-------|
| [client-facing-communications.md](client-facing-communications.md) | Professional client tone; **simple words** (especially email); short, clear, non-repetitive |

### AI coding & norms (optional reference)

| File | Topic |
|------|-------|
| [ai-coding-principles.md](ai-coding-principles.md) | Team norms for AI-assisted coding |
| [cursor-rules-ai-coding.md](cursor-rules-ai-coding.md) | Cursor-oriented coding guidance |
| [skill-session-learning.md](skill-session-learning.md) | Capturing learnings from sessions |
| [ai_coding_research_notes.md](ai_coding_research_notes.md) | Research notes |
| [CLAUDE-md-template.md](CLAUDE-md-template.md) | Template for CLAUDE.md-style instructions |

**Quick links:** [`.knowledge` root README](../README.md) · [`sessions/` layout](../sessions/README.md)

---

## Why a separate `rules/` folder?

- **Onboarding:** A new developer (or coding agent) can read one place and align with team practice.  
- **Stability:** Operational rules do not get lost inside a long session log.  
- **Evolution:** As the project adds **more resources and folders** under `.knowledge` (or elsewhere), we **update the handbook** in the same PR that adds structure, so the base stays coherent.

---

## Maintenance rule (editors + agents)

Whenever you:

- add a **new top-level folder** under `.knowledge/`, or  
- change **where** session logs, DB snapshots, or meeting notes live, or  
- introduce a **new convention** (naming, linking, review),

you **must** update **`knowledge-handbook.md`** (and this `README.md` index if a new doc is added) in the **same change**, so the next pull always includes up-to-date guidance.
