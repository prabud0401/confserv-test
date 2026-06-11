# Task T5 — Event workspace (admin → client → three panels)

| Field | Value |
|-------|-------|
| **Task ID** | T5 |
| **Priority** | P0 (#1) |
| **Owner** | Prabudeva / Sasindu |
| **Status** | **Phase 1+2 shipped** (workspace + extraction + DnD on main); **Phase 3 = cleanup** (Mon call) |
| **Parent** | [**P3** Extraction workspace](../2026-05-21-parent-p3-extraction-workspace/README.md) |
| **Plan** | [**PLAN.md**](./PLAN.md) |
| **Index** | [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md) |

---

## Goal (updated 2026-05-26 from Mon call)

**Phase 1 — Admin workspace** ✅ shipped 2026-05-25: three-panel events view, line items by section, changelog, history, compose email. PRs 5467–5470.

**Phase 2 — AI extraction** ✅ shipped 2026-05-25: three-panel extraction review, per-item approve/reject, source DnD, History Source tab, catalog matching. PRs 5486/5487.

**Phase 3 — Cleanup (current):** Barath from Mon call — "clean up what we agreed, stop scope creep":
- **Exact PDF preview** in source panel (show uploaded PDF, not re-rendered text)
- **Simplify source panel** — don't over-categorize
- **English only** — translate if needed, don't invent values

**Phase 4 — Client portal:** After Larissa Tuesday session — adjust customer upload/revision flow from hotel feedback. FT-9 e-sign / FT-10 PDF / FT-11 validation still not started.

**Phase 5 — Event mapper/gaps:** Gap detection between document events and Delphi events; drag reassignment. K8 bridge for production `source_document_text`.

---

## Phase 3 scope (current — cleanup from Mon call)

| Item | Detail |
|------|--------|
| **PDF preview** | Show exact uploaded PDF in source panel (online PDF viewer) — not re-rendered mess (Kasun) |
| **Source panel simplify** | Don't over-categorize; keep simple for now (Sasindu design question deferred) |
| **English** | Highgate US hotels — translate if other language, never invent |
| **Definite-first** | T1 polish: default tab = definite, not prospect |
| **Arrival filter** | Date range filter on arrival date (Barath confirmed) |

---

## Dependencies

| Type | Tasks |
|------|-------|
| **Done** | **T1** booking list · **T10** property catalog / sections |
| **Related** | **T6** catalog labels · **T4** client portal |
| **Later** | Three-panel extraction (Phase 3) |

---

## Acceptance criteria

### Phase 1 — Admin workspace ✅ shipped

- [x] Three-panel events workspace with line items by section
- [x] Add line item per section (reuse drawer)
- [x] Edits write `confserv_event_item_changelog`; History visible in UI
- [x] Compose email; table/workspace toggle

### Phase 2 — AI extraction ✅ shipped

- [x] Three-panel extraction review (source | items | Delphi mapping)
- [x] Per-item approve/reject before apply
- [x] Source line drag-and-drop to section
- [x] History Source tab with snippet highlight
- [x] Catalog match with confidence badges

### Phase 3 — Cleanup (Mon call)

- [ ] Exact PDF preview in source panel (uploaded file, not text)
- [ ] Source panel simplified (no advanced categorization yet)
- [ ] T1 definite-first default + arrival date filter

### Phase 4 — Client portal (after Larissa)

- [ ] Customer upload/revision flow validated with Larissa
- [ ] Client portal parity with staff extraction path

### Phase 5 — Event mapper / K8 bridge (later)

- [ ] Event gap detection + drag reassignment UI
- [ ] K8/Logic App → new extraction module for `source_document_text`

---

## Code hints

| Area | Path |
|------|------|
| Event detail | `frontend.../features/internal/bookings/EventDetailView.tsx` |
| Add line item | `features/tableViews/AddLineItemDrawer.tsx` |
| Sections | `lib/propertySectionCatalog.ts` |
| Changelog BE | `booking_mirror/persistence/changelog_persistence.py` |
| Changelog API/FE | `routes.py` · `bookingEventsApi.ts` |

---

## Sessions shipped

| Date | Session | PRs |
|------|---------|-----|
| 2026-05-25 | [`2026-05-25-t5-event-workspace-shipped`](../2026-05-25-t5-event-workspace-shipped/SESSION.md) | FE 5468/5469, BE 5467/5470 |
| 2026-05-25 | [`2026-05-25-t5-extraction-source-dnd-shipped`](../2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md) | FE 5487, BE 5486 |

## Related

- [`docs/cs-add-line-item-drawer.md`](../../docs/cs-add-line-item-drawer.md)
- [`docs/cs-property-admin.md`](../../docs/cs-property-admin.md)
- [`../2026-05-05_confserv-design-analysis/07_beo-workspace-solution.md`](../2026-05-05_confserv-design-analysis/07_beo-workspace-solution.md)
- Mon call: [`meetings/2026-05-25_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-25_conf-serv-internal-daily/MEETING.md)
- Fri call: [`meetings/2026-05-22_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-22_conf-serv-internal-daily/MEETING.md)

---

## Use in a new chat

Copy prompt from [**PLAN.md § New chat prompt**](./PLAN.md).
