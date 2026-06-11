# Session — T5 extraction Phase 2 + source DnD + history source panel

**Date:** 2026-05-25  
**Owner:** prabudeva  
**Branch:** `dev` → **main**  
**Repos:** `frontend.highgate_conference_services`, `backend.highgate_conference_services`, `.knowledge_confserv/database`

---

## Goal

1. **T5 Phase 2** — event-by-event extraction, three-panel review, per-item approve/reject before apply.
2. **Source line drag-and-drop** — drag a line from the source document onto a section header to create a new REVIEW result.
3. **History source panel** — link applied line items to extraction results; show source text + snippet highlight in workspace.

---

## Shipped

### Extraction Phase 2 (backend)

- Module: `conference_services/booking_mirror/extraction/` (parse, event map, section GPT, catalog match, orchestration).
- Portal APIs: approve, reject, PATCH, bulk-approve, apply, event-mapping, status with `source_document_text`.
- Commit: `1060dec` on `dev`.

### Extraction Phase 2 (frontend)

- `src/pages/client/extraction/` — three-panel UI (`ExtractionSourcePanel`, `ExtractionItemsPanel`, `ExtractionResultRow`, `ExtractionThreePanelView`).
- Wired in `LandingWelcomeModal` (client) and `BookingEventsWorkspaceView` (staff upload).
- Commit: `729777b` on `dev`.

### Source DnD + history (backend)

- `POST /portal/{token}/extract/{job_id}/results` — create result from source-line drop.
- `GET` extraction-source endpoints (booking, portal, event-item).
- Apply path sets `booking_mirror_event_item.extraction_result_id` on insert.
- `extraction_result_id` on `BookingEventItemFullRow` SELECT.
- Commit: `9c4280e` on `dev`.

### Source DnD + history (frontend)

- Draggable source lines; droppable section headers; `DragOverlay`; `createExtractionResult` mutation.
- `SourceDocTab` — real extraction data, `<mark>` snippet highlight.
- `BookingEventsWorkspaceView` — **Source** context tab when booking has extraction jobs.
- `SectionSourceButton.tsx`.
- Commit: `1356541` on `dev`.

---

## Database (dev + prod, 2026-05-25)

| Migration | Change |
|-----------|--------|
| `2026-05-25_extraction_approval_columns.sql` | `confserv_extraction_result`: approve/reject, `target_event_id`, `target_beo_section`; `confserv_extraction_job`: `extraction_mode`, event mapping cols, `source_document_text` |
| `2026-05-25_event_item_extraction_fk.sql` | `booking_mirror_event_item.extraction_result_id BIGINT NULL` |

Applied via `python scripts/run_sql_file.py ... --target dev|prod`. Greenfield: `confserv_create_tables.sql` + `confserv_dbdiagram.dbml` updated.

**Legacy items:** rows applied before deploy have no `extraction_result_id` until re-applied through the new apply path.

---

## PRs (Azure DevOps, dev → main)

| Repo | PR | Merge commit | Notes |
|------|-----|--------------|-------|
| Backend | [**5486**](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5486) | `9afed10` | Conflicts in `extraction_routes.py` / `extraction_schemas.py` — kept full `dev` |
| Frontend | [**5487**](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5487) | `142b24a` | Conflicts in extraction UI + RTK — kept full `dev` |

Merge prep commits: `00b3d0e` (BE), `4eaf7ce` (FE) — `Merge main into dev for release PR`.

---

## Prod smoke (after deploy)

- [ ] Staff: upload BEO → three-panel modal; approve items → apply to booking
- [ ] Drag source line onto section header → new REVIEW row appears
- [ ] Workspace: select applied line item → **Source** tab shows document + highlighted snippet
- [ ] Client portal: same extraction flow via `LandingWelcomeModal`

---

## Known gaps

- K8/Logic App path may not populate `source_document_text` — Source tab empty on prod K8 extractions until `confserv_rlm` bridge wired.
- Failed drag-create has no error toast.
- Middle panel may need refetch after section reassignment via drag.
- Legacy applied items have no `extraction_result_id` until re-applied.

---

## Follow-up phases (see also `.cursor/plans/ai_extraction_pipeline_plan_f5825c67.plan.md`)

### P0 — Make extraction real in prod

1. Deploy FE + BE from `main` (PRs **5487** / **5486**); prod smoke: upload → approve/apply → source DnD → Source tab
2. Wire K8/Logic App → `backend.../booking_mirror/extraction/` (prod still uses `catalog_extract_flow.py`)
3. Populate `source_document_text` on K8 jobs

### P1 — Complete the extraction product loop

4. Event mapping + gap UI in popup (`popup-event-mapper`)
5. Client portal extraction E2E (`/client/:token`)
6. End-to-end K8 validation — gaps visible on prod path

### P2 — Quality / polish

7. Toast on failed drag-create
8. Refetch items panel after section reassignment drag
9. Legacy applied items — re-apply for `extraction_result_id`
10. Close stale plan todos (`popup-result-row` → completed)

### Phase 3 — Cleanup (Mon 2026-05-25 call)

11. Exact PDF preview · simplify source panel · English-only (Bardo-only demos: already in use)

### P3 — Extraction-adjacent

12. **T6** catalog label cleanup · **T8** multi-event BEO rules · **K8 runtime routing** (scaffolding done)

---

## Next (summary)

- **Now:** P0 deploy + smoke ✅ → Phase 3 cleanup (PDF preview, source panel, T1 filters)
- **After Larissa:** client portal polish
- **Then:** event mapper/gaps UI, K8 bridge, T6/T8
