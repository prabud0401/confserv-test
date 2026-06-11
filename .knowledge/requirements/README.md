# ConfServ (Conference Services) — Requirements & Specifications

## Single Source of Truth

[`SRS_Hotel_Bardo_Event_Portal.md`](SRS_Hotel_Bardo_Event_Portal.md) is the **only** source of truth for the ConfServ / Hotel Bardo Event Portal platform. Every feature, enhancement, and bug fix must be reflected here once complete.

No requirement, planning, or specification documents should live inside the frontend, backend, or automation codebases. All requirement work happens exclusively in this `requirements/` folder.

---

## Folder Structure

```
requirements/
├── README.md                                # This file — rules & process
├── SRS_Hotel_Bardo_Event_Portal.md          # Single source of truth (DO NOT edit during dev)
├── MIRO_FLOW_Hotel_Bardo_Event_Portal.md    # Miro board build-out (permanent reference)
├── DEVELOPMENT_RULES.md                     # Process rules (IDE-pasteable)
│
├── frontend/                                # Frontend tasks (UI, pages, components)
│   └── <task-name>/                         # e.g. event-booking-flow/
│       ├── requirements.md                  # What we're building & why
│       └── *.md                             # Research, notes, sources
│
├── backend/                                 # Backend tasks (API, models, logic)
│   └── <task-name>/
│       └── *.md
│
└── automation/                              # Automation tasks (BEO generation, RLM, pipelines)
    └── <task-name>/
        └── *.md
```

**Cross-cutting tasks** (touching frontend + backend + automation) go under the area where the **primary change** lives. Add a note in the requirements.md referencing the other areas.

---

## Task Lifecycle

### 1. Start — Create the task folder
```
requirements/<area>/<task-name>/
```
- `<area>` = `frontend` | `backend` | `automation`
- `<task-name>` = kebab-case descriptor (e.g. `event-booking-flow`, `beo-pdf-generation`, `rlm-integration`)
- Create a `requirements.md` inside with: problem statement, scope, relevant files, constraints

### 2. Work — Keep all docs in the task folder
- Planning briefs, implementation plans, research notes, meeting extracts, source screenshots — all go here
- **DO NOT** edit `SRS_Hotel_Bardo_Event_Portal.md` during development
- **DO NOT** put requirement docs anywhere in the frontend/backend/automation codebases

### 3. Complete — Merge into SRS, then delete the folder
Once the task is fully implemented, tested, and merged to `main`:
1. Update `SRS_Hotel_Bardo_Event_Portal.md` to reflect the new system behavior
2. Bump the SRS version number
3. **Delete the entire task folder** — nothing lingers after completion
4. The SRS is now the only record of what was built

### 4. Verify — The folder must be empty after completion
After merging to SRS, `requirements/<area>/` should contain only `.gitkeep` (no leftover task folders). If a task folder exists, the task is either in-progress or was not properly closed out.

---

## Permanent Reference Files

| File | Purpose | Editable? |
|------|---------|-----------|
| `SRS_Hotel_Bardo_Event_Portal.md` | Full system spec — single source of truth | Only after a task is complete |
| `MIRO_FLOW_Hotel_Bardo_Event_Portal.md` | Miro board swimlane reference | Update when Miro board changes |

---

## Rules Summary

| Rule | Description |
|------|-------------|
| **SRS is truth** | `SRS_Hotel_Bardo_Event_Portal.md` is the only permanent specification document |
| **No docs in codebases** | No `.md` requirement/planning files in `frontend.*`, `backend.*`, or `highgate_conference_services` repos |
| **Area-based folders** | Tasks go under `frontend/`, `backend/`, or `automation/` — not at the root of `requirements/` |
| **Create on start** | Every new task gets `requirements/<area>/<task-name>/` with a `requirements.md` |
| **Delete on complete** | Once SRS is updated, the task folder is deleted entirely |
| **Branch per task** | Create a feature branch (e.g. `feature/<task-name>`) from latest `dev` before starting |
| **No SRS edits during dev** | Only update the SRS after the task is fully complete and verified |

---

**Mirror (program knowledge hub):**  
`C:\Users\prabu\OneDrive - Blue Ocean Strategic Partners\Prabudeva .Knowledge\.knowledge-BlueoceanSP\projects\.knowledge_confserv\requirements\` (same filename structure).

**Authoritative for edits:** Prefer updating this backend folder first, then copy to `.knowledge_confserv/requirements/` when committing knowledge-hub changes.
