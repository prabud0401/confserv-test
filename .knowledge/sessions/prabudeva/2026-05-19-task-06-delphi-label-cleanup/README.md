# Task T6 — Delphi catalog label cleanup

| Field | Value |
|-------|-------|
| **Task ID** | T6 |
| **Priority** | P1 |
| **Owner** | Prabudeva / Sasindu |
| **Status** | **Deferred** — Barath 2026-05-21: finish extraction path first; duplicates/revisions later |
| **Parent** | [**P3** Extraction workspace](../2026-05-21-parent-p3-extraction-workspace/README.md) |

## Goal

Clean up **Delphi catalog labels** in ConfServ in two layers:

1. **Display-name column** — map friendly labels without changing original Delphi names (no full “manage Delphi fields” admin UI yet).
2. **Rich-text / export artifacts** — strip markers (e.g. `**bold**` from Delphi exports) and filter **system-only fields** from customer-facing lists.

## Background

- **2026-05-21 internal:** Barath — **defer** catalog dedupe, revisions, duplication work until three-panel extraction shipped.
- **2026-05-18 client:** ~1500+ setup rows; catalog hygiene prerequisite.

## Dependencies

| Type | Tasks |
|------|-------|
| **Related** | T4 (Excel pack), **T5** (side-by-side display) |
| **Blocked by** | Soft: basics (T1/T2) per Barath |
| **Blocks** | None |

## Acceptance criteria

- [ ] Schema or mirror table has **cleanup/display** column separate from Delphi raw label.
- [ ] Extraction/UI prefer display name when present.
- [ ] Catalog/options in UI without raw markdown artifacts.
- [ ] System-only fields filtered from customer-facing lists.
- [ ] Document how hotel marks rows in Excel → bulk update path (future).

## Use in a new chat

```
ConfServ only. Task T6 — Delphi catalog label cleanup (display-name column + rich-text strip).
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-19-task-06-delphi-label-cleanup/README.md
Owners: Prabudeva (display column), Sasindu (rich-text / system-field filter).
```
