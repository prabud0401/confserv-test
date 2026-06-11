# Conf Serv — Internal (2026-05-12)

| Item | Location |
|------|----------|
| **Transcript** | `transcript.vtt` (moved from workspace root `ConfServ Internal.vtt`) |

Recording ~**54 minutes** (WebVTT end timestamps). Prior internal daily for **2026-05-11** lives under `../2026-05-11_conf-serv-internal-daily/`; this folder is the **May 12** internal sync.

## Notes from this call (indexed)

**Design direction (reuse internal portal chrome)**

- Prefer the **new internal portal frontend** (“dev-2” branch / deployed sandbox) as the **reference implementation** for **internal/admin** layouts, navigation density, KPI + table patterns, and split workspaces (form + preview).
- Produce a **product-agnostic** handoff describing **tokens, layout, icons, and components only** — not the source product name (for sibling design tooling and agents).
- **Client-facing portals** remain visually **different**: hospitality / warmer treatment and brand-forward theme; internal tools stay on the cooler “enterprise workspace” chroma (see **`../../sessions/prabudeva/2026-05-12_internal-enterprise-portal-ui-spec/internal-enterprise-portal-ui-spec.md`**).

**Technical topics (engineering)**

- **SQLite “database locked”**: local tooling issue for one developer; escalate with provider of the DB artifact; SQLite not the long-term persistence target for large JSON blobs discussed in-thread.
- **JSON in SQL vs other stores**: discussion on persistence shape and query ergonomics — prefer patterns that avoid repeated full JSON churn for marginal edits where possible; align with caching / “silent save” strategies discussed for frontends.

**Operational**

- Sandbox deployment exists for the new frontend; exact URL tracked in internal team chats (retrieve from channels if needed).

## Related artefact

- **Design-agent UI reference (neutral):** [internal-enterprise-portal-ui-spec.md](../../sessions/prabudeva/2026-05-12_internal-enterprise-portal-ui-spec/internal-enterprise-portal-ui-spec.md) — session folder + `SESSION.md` per `.knowledge/sessions/README.md`
- **SQL × MongoDB × tables/columns:** folder [`sessions/prabudeva/2026-05-13_sql-mongodb-persistence-meeting/`](../../sessions/prabudeva/2026-05-13_sql-mongodb-persistence-meeting/) — persistence notes in `sql-mongodb-persistence-layout.md`; **table/column list** belongs in `tables-from-hassan-sqlite.md` (filled from Hassan’s SQLite handoff, not Azure export docs).
