# Session: Knowledge base — per-developer `sessions/` layout

| Field | Value |
|--------|--------|
| **Session folder** | `sessions/prabudeva/2026-04-22_knowledge-sessions-layout/` |
| **Primary doc** | `SESSION.md` (this file) |
| **Status** | complete for this tranche (re-open or add `CHANGELOG.md` if the convention evolves) |
| **Owner** | Prabudeva Udayasooriya |

## Why this session exists

Several developers will share **`.knowledge`**. Dated work was originally under `sessions/2026-04-*/` at the **root** of `sessions/`, so two people could edit the same tree and cause **merge conflicts**. The fix is a **per-identity** segment: `sessions/<username>/YYYY-MM-DD_topic/`.

## What we did

### 1. Folder moves (mechanical)

All existing session content was moved under **`sessions/prabudeva/`** (this repo’s owner folder):

| New path | Previous path (before move) |
|----------|-----------------------------|
| `sessions/prabudeva/2026-04-09_mvp-v1-bulletproof-build/` | `sessions/2026-04-09_mvp-v1-bulletproof-build/` |
| `sessions/prabudeva/2026-04-21_portal-rework-baseline/` | `sessions/2026-04-21_portal-rework-baseline/` |
| `sessions/prabudeva/2026-04-22_engineering-auth-parity/` | (already under prabudeva when captured in git) |

### 2. Team rule (new file)

- **`sessions/README.md`** — canonical rule: **never** add new work directly under `sessions/`; always `sessions/<your-azure-or-git-username>/...`. Other developers add e.g. `sessions/jdoe/...` in parallel; no file-path overlap with `prabudeva/`.

### 3. Cross-links updated (hub + umbrella)

| Artifact | Update |
|----------|--------|
| **`.knowledge/README.md`** | Intro + table paths; tree diagram; replace generic `sessions/2026-…` with `sessions/prabudeva/…` or “per-user” wording where the doc does not exist yet (automation design, API contract). |
| **`index.html`** | MVP card → `sessions/prabudeva/.../session-notes.md`; “sessions” card → **`sessions/README.md`** (per-developer). |
| **`RESTORE.md`** | Recovery must preserve `sessions/README.md` and `sessions/prabudeva/`. |
| **`ONBOARDING.md`** | “Where to find things” table: new row to **read `sessions/README.md` first**; session path examples use `prabudeva/`. |
| **`PROJECT_REFERENCE.md`** | Footnote: session notes live under `sessions/<username>/`. |
| **`DEMO_AND_ROADMAP.md`** | Automation / knowledge paths use `prabudeva/` and point at `sessions/README.md`. |
| **`reference/CONF_SERV_TASKS_AND_CHANGELOG.md`** | Source path → `../sessions/prabudeva/.../session-notes.md`. |
| **Session internals** | `2026-04-22_engineering-auth-parity/SESSION.md`, `2026-04-21/REFERENCE_PROJECT_ALIGNMENT.md`, `2026-04-09/.../session-notes.md` — internal links to `sessions/prabudeva/...`. |
| **Workspace (no git at monorepo root)** | `ConfServ/DEMO_AND_ROADMAP.md` — pointer to backend `sessions/README.md` and `sessions/<username>/`. |
| **`highgate_conference_services/.knowledge/README.md`** | Canonical table row → `backend.../sessions/README.md`. |

### 4. Git (backend)

| Commit | Message (short) |
|--------|-----------------|
| `7dfc216` | `docs(knowledge): namespace sessions under sessions/prabudeva` |
| `15134ca` | `docs(knowledge): align hub with sessions/<username>/ convention` |

Umbrella repo: **`highgate_conference_services`** — `cc457ca` documents the same `sessions/README.md` in the table.

## How others should work

1. Create **`sessions/<your-username>/`** (use the same id you use in Azure DevOps / git, lowercase, no spaces).
2. Add **`YYYY-MM-DD_short-topic/`** per thread of work, with `SESSION.md` or `session-notes.md` as needed.
3. Do **not** add folders directly under `sessions/` except the shared **`README.md`**.

## Related sessions

- **`sessions/prabudeva/2026-04-22_engineering-auth-parity/SESSION.md`** — product/auth work the same week (orthogonal to this doc hygiene).
- **`sessions/prabudeva/2026-04-21_portal-rework-baseline/`** — branch / portal baseline (earlier context).
