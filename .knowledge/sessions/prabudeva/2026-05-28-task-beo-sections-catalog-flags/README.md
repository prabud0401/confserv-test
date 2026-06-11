# Task — BEO section order, Set field, property catalog admin & visibility flags

| Field | Value |
|-------|-------|
| **Slug** | `2026-05-28-task-beo-sections-catalog-flags` |
| **Priority** | **P0** (section + Set before Tue 2026-06-03) · **P1** (catalog admin + flags) |
| **Owner** | Prabudeva |
| **Status** | **Shipped** (2026-05-28) — QA + Bardo template pull before 2026-06-03 call |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) · [**P3** Extraction workspace](../2026-05-21-parent-p3-extraction-workspace/README.md) |
| **Task board** | [`2026-05-19-internal-daily-tasks`](../2026-05-19-internal-daily-tasks/README.md) |
| **Client context** | [2026-05-26 Larissa MEETING](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) · [Barath minutes](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md#barath-formal-minutes-emailed-2026-05-26) |
| **Repos** | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` · `backend.highgate_conference_services` |
| **Prod** | https://highgate-conference-services.blueoceansp.ai/ |

---

## Merged scope (one session)

This session combines four related items that all touch **BEO sections, event header, and property catalog** in the portal and Delphi mirror.

| # | Was | Deliverable |
|---|-----|-------------|
| 1 | **Section order** P0 | Portal BEO line-item sections display **Food → Beverage → Setup → AV → Additional Notes/Other** (billing / event notes / room rental below) |
| 2 | **Set field** P0 | **Set** (room setup count) on **event header**, pulled from Delphi (`nihrm__Set__c` on event) |
| 3 | **CAT-2** | **Property-wise BEO sections & items management** — streamline/enhance admin UI for sections + catalog items per property |
| 4 | **CAT-3** | **Show External / Show Internal** flags per catalog item (Delphi = master; portal respects flags) |

**Related but separate session:** **CAT-1** Delphi inactive automation (Larissa Excel → mark Remove rows inactive) — depends on Larissa sheet; not in this session unless you explicitly include it.

---

## Barath / Larissa decisions (2026-05-26)

- Section order validated: **Food → Beverage → Setup → AV → Notes**
- **Expected** from Delphi; **Guaranteed** customer-editable; **Set** from Delphi at event header
- Catalog: **Show External** + **Show Internal** per item; internal-only hidden from customer
- Delphi remains **master catalog**; portal mirrors selections

---

## Acceptance criteria

### 1 — Section order (P0)

- [x] Workspace + client portal render BEO sections in order: **Food → Beverage → Setup → AV → Notes/Other** (`property_catalog_section_config.sort_order`)
- [x] Billing, event notes, room rental below main sections (per minutes) — seed buckets 100+
- [x] Matches extraction mapping / `beo_section` grouping where applicable (`catalogPortalConfig.ts`)

### 2 — Set field (P0)

- [x] Event header shows **Set** (room setup count) from Delphi pull
- [x] BE mirror `nihrm__Set__c` → `event_set` — FE `EVENT_DETAIL_CS_HEADER_KEYS` + table-view `default_visible=1`
- [x] Visible on staff workspace (client header if column configured)

### 3 — Property BEO sections & items admin (CAT-2)

- [x] Per-property admin: master–detail sections nav + `AdminTable`; up/down reorder
- [x] Builds on [`2026-05-25-property-catalog-merge-shipped`](../2026-05-25-property-catalog-merge-shipped/SESSION.md)
- [ ] Barath sign-off on simplified workflow (target **2026-06-03** call)

### 4 — Show External / Internal flags (CAT-3)

- [x] Catalog items + sections: **Show External** / **Show Internal** (portal DB; staff-editable)
- [x] Customer-facing views filter by flags (`propertyCatalogVisibility.ts` + portal config)
- [x] Staff sees both per flags
- [ ] **Follow-up:** mirror Delphi field names when Larissa/Ileana confirm (CAT-1 track)

---

## Suggested build order

1. **Section order** (FE sort/group — fastest win for Tue demo)  
2. **Set field** on event header (FE + confirm BE pull)  
3. **Property sections/items admin** (CAT-2 — larger UX)  
4. **External/Internal flags** (CAT-3 — may need Delphi field names from Larissa/Ileana)

---

## Code hints

| Area | Path / notes |
|------|----------------|
| Event fields | `backend.../booking_mirror/specs/mirrored_field.py` — `nihrm__Set__c` → `event_set` |
| Section grouping | `EventDetailLineItemsPanel.tsx`, `beo_section` on line items |
| Property catalog | `PropertyCatalogPage.tsx`, `PropertySettingsLayout.tsx` |
| Prior catalog ship | [`2026-05-25-property-catalog-merge-shipped`](../2026-05-25-property-catalog-merge-shipped/SESSION.md) |
| Docs | `docs/cs-property-admin.md` |

---

## Out of scope (this session)

- **CAT-1** Excel → Delphi inactive automation (separate; after Larissa sheet)
- Push selections back to Delphi
- Customer step journey wizard (P2)
- PDF export / e-sign / billing

---

## Use in a new chat

```
ConfServ only. Work on merged task: BEO section order, Set field, property catalog admin, Show External/Internal flags.

Read first:
projects/.knowledge_confserv/sessions/prabudeva/2026-05-28-task-beo-sections-catalog-flags/README.md

Repos:
D:\BlueOcean main\ConfServ\frontend.highgate_conference_services
D:\BlueOcean main\ConfServ\backend.highgate_conference_services

Priority: section order + Set field before Tue 2026-06-03 Larissa call; then CAT-2 admin UX; then CAT-3 flags.
```

---

*Opened 2026-05-28 — merges P0 section/Set + CAT-2/CAT-3 from task board.*
