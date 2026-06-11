# `flow/` — Mermaid diagrams (backend mirror & tables)

Use **[Mermaid Live Editor](https://mermaid.live/)**: open a `.mmd` file here, **copy the entire file contents**, paste into the editor, and export PNG/SVG if needed.

## Files

| File | What it shows | Update when |
|------|----------------|-------------|
| [`backend-delphi-pull-and-persist.mmd`](./backend-delphi-pull-and-persist.mmd) | End-to-end **pull pipeline** (SOQL → cursor writes → `ensure_booking_jobs`) and **table touchpoints** with key columns | Delphi pull code paths, new sync steps, new mirror tables |
| [`../docs/delphi-sync-catalogue.md`](../docs/delphi-sync-catalogue.md) | **Text catalogue** of all 4 POST pull endpoints, UI triggers, tables, steps (also in CS Settings → Property → Delphi sync) | New pull endpoint or UI trigger |
| [`backend-confserv-mirror-erd.mmd`](./backend-confserv-mirror-erd.mmd) | **Entity diagram**: `[confserv]` mirror + `confserv_booking_job` + key columns / FKs | `confserv_create_tables.sql` / DBML changes, new columns |

## Maintenance (team + agents)

- After any change to **booking mirror persistence**, **pull sync**, or **`[confserv]` DDL** for mirror/property/job tables, **update the matching `.mmd`** in the same PR or follow-up commit.
- Prefer keeping **one logical diagram per file** so mermaid.live paste stays simple.
- If a diagram outgrows one screen, split into another `.mmd` and add a row to the table above.

## Tips for mermaid.live

- **Syntax errors**: node IDs must not contain spaces; use `camelCase` or underscores.
- **Large ER diagrams**: zoom in the live preview; export SVG for docs.
- **Version**: diagrams follow [Mermaid](https://mermaid.js.org/) syntax supported by the live editor (update wording here if the team standardizes a Mermaid version in CI).
