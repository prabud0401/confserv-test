# Highgate ConfServ — portal stack (May 2026)

**Frontend** (`frontend.highgate_conference_services`, **`main`**): Dynamic `/:prefix/*` staff routes via `StaffLayout`. Sidebar **MAIN / INSIGHTS / MANAGE / ADMIN**. **MANAGE:** Clients + **CS** (`user-approvals`). Initiate portal link in-place modal. Vite **5180**; proxy `/api` → `8010`.

**Backend** (`backend.highgate_conference_services`, **`main`**): Login + portal RBAC (Ninja `/api/user`). External users API, booking initiate email, OTP gate, welcome emails. Seed: `python manage.py seed_portal_permissions`.

**K8 / automation** (`highgate_conference_services/confserv_rlm`, **`dev`**): `catalog_extract_flow` now writes `source_document_text` + `event_gap_details` via `extraction_k8_helpers.py`.

**Prod:** https://highgate-conference-services.blueoceansp.ai

**Latest (2026-05-26):** **Unified extraction cleanup** on **main** (FE `8f42134` → `85ac65b`, BE `c066c0e`). Interactive **Review event mapping** screen + `PUT /portal/.../event-mapping`; Sprint 1 UI (inline Text/PDF tabs, 45/20/35, PDF blob); inbox/clients registry + DDL on dev+prod. **Fix:** FE `85ac65b` — RTK Query `providesTags`/`invalidatesTags` on event-mapping mutation (toast `invalidatesTags` undefined; backend PUT still returned 200). **Architecture doc:** `highgate_conference_services/confserv_rlm/extraction_backend_bridge.md` (dev `68f6c71`) — upload always backend; AI default in-process on App Service; K8 only via Logic App. **Local dev:** extraction runs in **backend** (`extraction_flow.py`), not automation repo. Client session: **`meetings/2026-05-26_conf-serv-client-hotel-bardo/`**.

**Prior (2026-05-25):** **T5 extraction Phase 2 + source DnD** — three-panel extraction review (approve before apply), drag source lines to sections, History **Source** tab. PRs **5487** FE / **5486** BE → **main**. Session: **`sessions/prabudeva/2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md`**.

**Prior (2026-05-25):** **T5 event workspace** — `/cs/bookings/events/:id`, inline history/emails, compose email. PRs **5468/5469** FE, **5467/5470** BE.

**Prior (2026-05-25):** **Property admin** — unified Catalog, Delphi sync. PRs **5453** FE / **5454** BE. **`docs/cs-property-admin.md`**.

**Client meeting today:** Hotel Bardo working session — [`meetings/2026-05-26_conf-serv-client-hotel-bardo/agenda-presentation.md`](meetings/2026-05-26_conf-serv-client-hotel-bardo/agenda-presentation.md).

**Plans superseded:** `unified_extraction_cleanup_31b2057c.plan.md` replaces ai_extraction_pipeline, phase_3_full_cleanup, source_dnd_and_history plans.

**Ops pitfall:** `load_dotenv(..., override=True)` ignores shell `DB_*` when `.env` exists. **Table columns 0 of 0:** `python scripts/run_manage.py apply_confserv_table_view_ddl --target dev|prod`.

See: `docs/cs-property-admin.md`, `docs/cs-staff-portal-routes.md`, `docs/portal-access-catalogue.md`, `docs/cs-external-users-and-email.md`.
