# ConfServ (Conference Services) — Development Rules

These rules govern how requirements, features, enhancements, and bug fixes are documented and tracked for the ConfServ / Hotel Bardo Event Portal platform. Follow them without exception.

---

## Rule 1: Single Source of Truth

`backend.highgate_conference_services/requirements/SRS_Hotel_Bardo_Event_Portal.md` is the **only** permanent specification document for the ConfServ platform. All other requirement files are temporary and must be deleted once their task is complete and the SRS is updated.

## Rule 2: No Requirement Docs in Codebases

Never create or store `.md` requirement files, planning briefs, implementation plans, or specification documents inside:
- `frontend.highgate_conference_services/` (no `docs/` folder for requirements)
- `backend.highgate_conference_services/` (outside of `requirements/`)
- `highgate_conference_services/` (automation repo)

All requirement work lives exclusively in `backend.highgate_conference_services/requirements/`.

## Rule 3: Area-Based Folder Structure

When starting any new task (feature, enhancement, or bug fix that needs documentation), create a folder:

```
requirements/<area>/<task-name>/
```

Where:
- `<area>` = `frontend` | `backend` | `automation`
- `<task-name>` = kebab-case (e.g. `event-booking-flow`, `beo-pdf-generation`)

Cross-cutting tasks go under the area with the **primary** change.

## Rule 4: Task Lifecycle

1. **Start**: Create `requirements/<area>/<task-name>/requirements.md` with problem statement, scope, and relevant files
2. **Work**: All planning, research, notes, and source docs go in the task folder. DO NOT edit the SRS during development.
3. **Complete**: Once the task is implemented, tested, and merged to `main`:
   - Update `SRS_Hotel_Bardo_Event_Portal.md` to reflect the new behavior
   - Bump the SRS version number
   - **Delete the entire task folder** — nothing lingers
4. **Verify**: After completion, `requirements/<area>/` should contain only `.gitkeep`

## Rule 5: Branch Per Task

Before starting work, create a feature branch from latest `dev`:
- Format: `feature/<task-name>` (e.g. `feature/event-booking-flow`)
- Apply to both frontend and backend repos if the task touches both

## Rule 6: Commit Discipline

Commit and push when you complete a logical unit of work (e.g. finished a page, completed a component, fixed a bug). Do not commit after every small edit — commit at meaningful checkpoints. When moving from one page/file to the next, commit the completed work first.

## Rule 7: SRS Version Tracking

When updating the SRS after a completed task:
- Increment the version (e.g. 1.1.0 → 1.2.0 for features, 1.1.0 → 1.1.1 for fixes)
- Update the date
- Update the footer with a brief changelog note
- The SRS is now the only record of what was built
