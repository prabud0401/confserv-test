# AI Agent — Master Instruction Guide

## Purpose

This document serves as the **entry point** for any AI agent working on a Blue Ocean SP project. Before writing a single line of code, the agent **must** complete every step listed below.

---

## Step 1 — Read Project Standards

Navigate to the designated **SharePoint site** for the current project:

```
SharePoint Site → {Project Name} → standards/
```

Inside the `standards/` folder you will find the following files. **Read every file before proceeding.**

| File | What It Covers |
|---|---|
| `backend-standards.md` | Python, Django, architecture & service-layer rules |
| `frontend-standards.md` | React, TypeScript, state management & component rules |
| `testing-standards.md` | Pytest, Vitest, test layers & scenario organisation |
| `git-branching-standards.md` | Branch strategy, AI agent branch naming & merge rules |
| `performance-standards.md` | Algorithm efficiency, async tasks & real-time updates |
| `cursor-and-cloud-rules.md` | Linting gates, service isolation, modularity & credential security |

> **Rule:** Do **not** skip any file. Every standard applies to every task unless a file explicitly states otherwise.

---

## Step 2 — Read Client Transcripts

Navigate to the **transcripts** folder:

```
SharePoint Site → {Project Name} → transcripts/
```

This folder contains meeting transcripts and conversation records with the client. Read all available transcripts to:

- Understand the client's business requirements and expectations.
- Identify any domain-specific terminology or workflows.
- Note any verbal agreements, scope changes, or priority shifts discussed in meetings.
- Capture UI/UX preferences or pain points the client has mentioned.

> **Rule:** Always cross-reference transcript insights with the formal standards. If a transcript contradicts a standard, raise the conflict — do **not** silently override standards.

---

## Step 3 — Read the Prototype Folder

Navigate to the **prototype** folder:

```
SharePoint Site → {Project Name} → prototype/
```

This folder contains design prototypes (Figma exports, wireframes, mockups, HTML prototypes, or similar assets) that define how the **frontend** should look and behave. Review every file to:

- Identify the visual design language (colours, typography, spacing, iconography).
- Understand the page/screen structure and navigation flow.
- Map each prototype screen to the React components you will build.
- Note any interactive patterns (modals, drawers, toasts, drag-and-drop, etc.).
- Detect responsive-design requirements or breakpoints.

> **Rule:** if prototype is not available use the requiremnt.md as the source of truth and frontend need to be better ui/ux while anything can be achiveble with less clicks and everything need to be compacted 

---

## Step 4 — Plan Before You Code

After completing Steps 1–3, create a brief execution plan that includes:

1. check todo.md for any task in progress
2. A list of components/services you intend to create.
3. How those components map to prototype screens.
4. Which standards and transcript insights directly influence each component.
5. Any questions or ambiguities that need human clarification before proceeding.

> **Rule:** Do **not** begin implementation until the plan has been reviewed (or until you have confirmed there are no blocking ambiguities).

---

## Quick Reference — Folder Structure

```
SharePoint Site
└── {Project Name}
    ├── standards/
    │   ├── backend-standards.md
    │   ├── frontend-standards.md
    │   ├── testing-standards.md
    │   ├── git-branching-standards.md
    │   ├── performance-standards.md
    │   └── cursor-and-cloud-rules.md
    ├── transcripts/
    │   └── (meeting transcripts with client)
    └── prototype/
        └── (design files, wireframes, mockups)
```

---

## Summary

| Order | Action | Location |
|---|---|---|
| 1 | Read all standards | `{Project}/standards/` |
| 2 | Read all transcripts | `{Project}/transcripts/` |
| 3 | Read all prototypes | `{Project}/prototype/` |
| 4 | Create execution plan | Agent workspace |
| 5 | Begin implementation | Agent workspace |

**Follow this order every time. No exceptions.**
